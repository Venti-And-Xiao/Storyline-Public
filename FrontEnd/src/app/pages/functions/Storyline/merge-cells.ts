import type { Cell } from '@antv/x6';

type Item = Cell.Properties;
export type Difference = { title: string; local: string; remote: string };
export type Resolution = 'local' | 'remote';

// Compare JSON values without treating the insertion order of keys as an edit.
export function equal(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && equal(a[k], b[k]));
}

export function endpoints(item: Item) {
    return [item?.['source'], item?.['target']].map(end => typeof end === 'string' ? end : end?.cell)
        .filter((id): id is string => typeof id === 'string');
}

function caption(item?: Item) {
    return item?.['labels']?.[0]?.attrs?.label?.text ?? item?.attrs?.['text']?.['text'];
}

function describe(item?: Item, field?: string) {
    if (!item) return '已删除';
    const point = item['position'];
    const size = item['size'];
    if (field === 'position' && point) return '位置 (' + point.x + ', ' + point.y + ')';
    if (field === 'size' && size) return '尺寸 ' + size.width + ' × ' + size.height;
    if (field === 'angle') return '角度 ' + (item['angle'] ?? 0) + '°';
    if (field === 'vertices') return '折点 ' + JSON.stringify(item['vertices'] || []);
    return String(caption(item) || (endpoints(item).length ? '保留连线' : '保留节点'));
}

// Each X6 property is one operation: moving a node and changing its text
// compose, but two different positions must never form a spurious (x, y).
export function mergeCells(base: Item[], local: Item[], remote: Item[], prefer: Resolution = 'local') {
    const index = (items: Item[]) => new Map(items.map(item => [item.id, item]));
    const before = index(base), mine = index(local), theirs = index(remote);
    const selected = prefer === 'local' ? mine : theirs;
    const merged = new Map<string, Item>();
    const conflicts: Difference[] = [];

    for (const id of new Set([...theirs.keys(), ...mine.keys()])) {
        const original = before.get(id), a = mine.get(id), b = theirs.get(id);
        const conflict = (field?: string) => conflicts.push({
            title: caption(original) || (endpoints(a || b).length ? '连线' : '故事节点'),
            local: describe(a, field), remote: describe(b, field)
        });
        let result: Item;
        if (equal(a, b) || equal(b, original)) result = a;
        else if (equal(a, original)) result = b;
        else if (!a || !b || !original) {
            conflict();
            result = selected.get(id);
        } else {
            const entries: [string, unknown][] = [];
            for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
                let source = a;
                if (equal(a[key], original[key])) source = b;
                else if (!equal(b[key], original[key]) && !equal(a[key], b[key])) {
                    conflict(key);
                    source = selected.get(id);
                }
                if (Object.hasOwn(source, key)) entries.push([key, source[key]]);
            }
            result = Object.fromEntries(entries);
        }
        if (result) merged.set(id, result);
    }

    // X6 disallows a second connection between the same two ports. Authors
    // drawing it independently get different IDs, so match these new edges by port.
    const links = new Map<string, Item>();
    for (const [id, edge] of merged) {
        const source = edge['source'], target = edge['target'];
        if (before.has(id) || !source?.port || !target?.port) continue;
        const key = JSON.stringify([source.cell, source.port, target.cell, target.port]);
        if (theirs.has(id)) {
            links.set(key, edge);
            continue;
        }
        const remoteEdge = links.get(key);
        if (!remoteEdge) continue;
        const identical = equal({ ...edge, id: remoteEdge.id }, remoteEdge);
        if (!identical) conflicts.push({
            title: '两人连接了同一对端口', local: describe(edge), remote: describe(remoteEdge)
        });
        merged.delete(identical || prefer === 'remote' ? id : remoteEdge.id);
    }

    // A new/edited edge can conflict with the other author's removal of its
    // endpoint. Resolve the edge and missing endpoint together, never orphan it.
    for (const [id, edge] of merged) {
        const missing = endpoints(edge).filter(ref => before.has(ref) && !merged.has(ref));
        if (!missing.length) continue;
        conflicts.push({
            title: '连线关联的节点已被删除',
            local: describe(mine.get(id)), remote: describe(theirs.get(id))
        });
        const preferred = selected.get(id);
        if (!preferred) {
            merged.delete(id);
            continue;
        }
        merged.set(id, preferred);
        for (const ref of endpoints(preferred)) {
            if (!merged.has(ref) && selected.has(ref)) merged.set(ref, selected.get(ref));
        }
    }
    return { cells: [...merged.values()], conflicts };
}
