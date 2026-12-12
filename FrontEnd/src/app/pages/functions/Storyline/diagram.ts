import { Cell, Graph, Node, Shape } from '@antv/x6';
import { Clipboard } from '@antv/x6-plugin-clipboard';
import { Export } from '@antv/x6-plugin-export';
import { History } from '@antv/x6-plugin-history';
import { Selection } from '@antv/x6-plugin-selection';
import { Snapline } from '@antv/x6-plugin-snapline';
import { Transform } from '@antv/x6-plugin-transform';
import { readCells } from './document';
import { endpoints, equal } from './merge-cells';

export const palette = [
    { kind: 'start', label: '开始', stroke: '#148569', fill: '#e0f7ee', width: 104, height: 48 },
    { kind: 'scene', label: '故事节点', stroke: '#4474cb', fill: '#edf4ff', width: 148, height: 64 },
    { kind: 'turn', label: '关键点', stroke: '#b57813', fill: '#fff5d9', width: 144, height: 96 },
    { kind: 'end', label: '结束', stroke: '#a64e74', fill: '#ffedf4', width: 104, height: 48 }
] as const;
export type Piece = typeof palette[number];
export type Mode = 'select' | 'pan' | 'connect';

const sides = ['top', 'right', 'bottom', 'left'];
const ports = {
    groups: Object.fromEntries(sides.map(position => [position, {
        position,
        attrs: { circle: { r: 5, magnet: true, stroke: '#197b74', strokeWidth: 1.6, fill: 'white', style: { visibility: 'hidden' } } }
    }])),
    items: sides.map(group => ({ group }))
};

// Keep the original shape names and geometry for already saved documents.
// Register once per module, never when switching from preview back to edit.
for (const [inherit, width, height] of [['rect', 66, 36], ['polygon', 70, 60], ['circle', 50, 50]] as const) {
    Graph.registerNode('custom-' + inherit, {
        inherit, width, height, ports,
        attrs: { body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' }, text: { fontSize: 14, fill: '#262626' } }
    }, true);
}

export function createDiagram(container: HTMLElement, editable: boolean, mode: () => Mode) {
    const graph = new Graph({
        container, width: container.clientWidth, height: container.clientHeight, async: false,
        grid: { visible: true, size: 10, type: 'dot', args: { color: '#bbc6d3', thickness: 1 } },
        scaling: { min: 0.05, max: 3 },
        moveThreshold: 2, clickThreshold: 2, magnetThreshold: 2,
        panning: { enabled: true, modifiers: editable ? ['ctrl', 'meta', 'space'] : null },
        mousewheel: { enabled: true, zoomAtMousePosition: true, modifiers: ['ctrl', 'meta'], minScale: 0.05, maxScale: 3 },
        interacting: () => editable && mode() === 'select',
        connecting: {
            snap: { radius: 24 }, allowBlank: false, allowLoop: false, allowEdge: false, allowNode: false,
            allowMulti: 'withPort', router: 'manhattan', connector: { name: 'rounded', args: { radius: 10 } },
            connectionPoint: 'anchor', createEdge: () => new Shape.Edge(edgeStyle),
            validateConnection: ({ targetMagnet }) => !!targetMagnet
        },
        highlighting: {
            magnetAdsorbed: { name: 'stroke', args: { attrs: { fill: '#18a780', stroke: '#18a780' } } }
        }
    }).use(new Export());
    if (editable) {
        graph.use(new Selection({
            enabled: true, multiple: true, rubberband: true, movable: true,
            pointerEvents: 'none', showNodeSelectionBox: true, showEdgeSelectionBox: false,
            multipleSelectionModifiers: ['shift', 'ctrl', 'meta']
        }))
            .use(new Snapline({ enabled: true }))
            .use(new Transform({ resizing: { enabled: true, orthogonal: false, minWidth: 48, minHeight: 34 }, rotating: true }))
            .use(new Clipboard());
    }
    return graph;
}

// Remote commands must never enter local undo. Also discard old commands
// that could revert a peer's newer property, remove a shared endpoint, or
// restore an edge to a node that has since disappeared.
export class DiagramHistory extends History {
    reconcile(previous: Cell.Properties[], next: Cell.Properties[]) {
        const old = new Map(previous.map(cell => [cell.id, cell]));
        const current = new Map(next.map(cell => [cell.id, cell]));
        const linked = new Set(next.filter(c => !equal(c, old.get(c.id))).flatMap(endpoints));
        const safe = ({ data }: History.Command) => {
            const a = old.get(data.id), b = current.get(data.id);
            if ('key' in data) {
                if (!a || !b || !equal(a[data.key], b[data.key])) return false;
                return [...endpoints(data.prev), ...endpoints(data.next)].every(id => current.has(id));
            }
            return equal(a, b) && !linked.has(data.id) && endpoints(data.props).every(id => current.has(id));
        };
        const retain = (commands: History.Commands) => Array.isArray(commands) ? commands.every(safe) : safe(commands);
        this.undoStack = this.undoStack.filter(retain);
        this.redoStack = this.redoStack.filter(retain);
    }
}

export function loadDiagram(graph: Graph, raw: string | null, editable: boolean) {
    graph.fromJSON({ cells: readCells(raw) });
    if (editable) graph.use(new DiagramHistory({ stackSize: 100 }));
}

export function fit(graph: Graph) {
    if (graph.getCells().length) {
        graph.zoomToFit({ padding: 48, maxScale: 1, minScale: 0.05, useCellGeometry: true });
        graph.centerContent({ useCellGeometry: true });
    } else {
        graph.zoomTo(1);
        graph.translate(0, 0);
    }
}

export function placeNode(graph: Graph, piece: Piece, center: { x: number; y: number }, avoidOverlap: boolean) {
    const { width, height, stroke, fill, kind } = piece;
    const diamond = kind === 'turn';
    const radius = kind === 'scene' ? 10 : height / 2;
    const x = Math.round((center.x - width / 2) / 10) * 10;
    let y = Math.round((center.y - height / 2) / 10) * 10;
    if (avoidOverlap) {
        const boxes = graph.getNodes().map(node => node.getBBox());
        while (boxes.some(b => x < b.right + 12 && x + width + 12 > b.x && y < b.bottom + 12 && y + height + 12 > b.y)) {
            y += 100;
        }
    }
    return graph.addNode({
        shape: diamond ? 'custom-polygon' : 'custom-rect',
        x, y, width, height, label: piece.label,
        attrs: {
            body: { fill, stroke, strokeWidth: 1.6, ...(diamond ? { refPoints: '0,10 10,0 20,10 10,20' } : { rx: radius, ry: radius }) },
            text: { fill: '#1d3046', fontSize: 14, fontWeight: 500, lineHeight: 18,
                textWrap: { width: diamond ? '62%' : -18, height: diamond ? '48%' : -12, ellipsis: true } }
        }
    });
}

const edgeStyle = {
    zIndex: 0,
    attrs: { line: { stroke: '#637b94', strokeWidth: 2, targetMarker: { name: 'block', width: 9, height: 7 } } }
};

export function connect(graph: Graph, from: Node, to: Node) {
    if (from.id === to.id) return false;
    const a = from.getBBox().center;
    const b = to.getBBox().center;
    const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y);
    const side = horizontal ? (b.x > a.x ? 1 : 3) : (b.y > a.y ? 2 : 0);
    const source = from.getPortsByGroup(sides[side])[0]?.id;
    const target = to.getPortsByGroup(sides[(side + 2) % 4])[0]?.id;
    if (graph.getOutgoingEdges(from)?.some(e => e.getTargetCellId() === to.id &&
        e.getSourcePortId() === source && e.getTargetPortId() === target)) return false;
    graph.addEdge({
        ...edgeStyle, source: { cell: from.id, port: source }, target: { cell: to.id, port: target },
        router: 'manhattan', connector: { name: 'rounded', args: { radius: 10 } }
    });
    return true;
}

export function labelOf(cell: Cell): string {
    if (cell.isEdge()) return String(cell.getLabelAt(0)?.attrs?.['label']?.['text'] ?? '');
    return String(cell.attr('text/text') ?? '');
}

export function changeLabel(cell: Cell, text: string) {
    if (cell.isEdge()) {
        if (text) {
            const previous = cell.getLabelAt(0);
            cell.setLabelAt(0, { ...previous, attrs: {
                ...previous?.attrs, label: { ...previous?.attrs?.['label'], text }
            } });
        } else if (cell.getLabels().length) cell.removeLabelAt(0);
    } else {
        // Older diagrams used unwrapped labels. Keep the saved dimensions and constrain new text.
        if (cell.attr('text/textWrap')) cell.attr('text/text', text);
        else cell.attr({ text: { text, textWrap: { width: -8, height: -6, ellipsis: true } } });
    }
}
