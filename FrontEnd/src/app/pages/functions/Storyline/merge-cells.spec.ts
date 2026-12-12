import { describe, expect, it } from 'vitest';
import { mergeCells } from './merge-cells';

const a = { id: 'a', shape: 'rect', position: { x: 10, y: 20 }, attrs: { text: { text: '开场' } } };
const b = { id: 'b', shape: 'polygon', position: { x: 300, y: 120 } };
const edge = { id: 'link', shape: 'edge', source: { cell: 'a', port: 'out' }, target: { cell: 'b', port: 'in' } };

describe('流程图的并发修改', () => {
    it('独立新增和删除按节点 ID 合并，重复收到相同版本不重复添加', () => {
        const c = { ...a, id: 'c' };
        const first = mergeCells([a], [a, b], [a, c]);
        expect(first.conflicts).toEqual([]);
        expect(first.cells).toEqual([a, c, b]);
        expect(mergeCells([a], first.cells, first.cells).cells).toEqual(first.cells);
        expect(mergeCells([a, b], [b], [a, b, c]).cells).toEqual([b, c]);
    });

    it('同时拖动和修改同一节点的文字，保留两者及已有的端口和连线', () => {
        const moved = { ...a, position: { x: 70, y: 80 } };
        const renamed = { ...a, attrs: { text: { text: '雨夜' } } };
        const result = mergeCells([a, b, edge], [moved, b, edge], [renamed, b, edge]);
        expect(result.conflicts).toEqual([]);
        expect(result.cells).toEqual([{ ...renamed, position: moved.position }, b, edge]);
    });

    it('同一节点移动到不同位置时需选择，其他变动始终保留', () => {
        const local = { ...a, position: { x: 30, y: 20 } };
        const remote = { ...a, position: { x: 10, y: 40 } };
        for (const choice of ['local', 'remote'] as const) {
            const result = mergeCells([a], [local, b], [remote], choice);
            expect(result.conflicts).toEqual([{ title: '开场', local: '位置 (30, 20)', remote: '位置 (10, 40)' }]);
            expect(result.cells).toEqual([choice === 'local' ? local : remote, b]);
        }
    });

    it('两人连到同一对端口时只保留一条连线，不同的连线文字需手动选择', () => {
        const other = { ...edge, id: 'other' };
        const base = [a, b];
        const result = mergeCells(base, [...base, edge], [...base, other]);
        expect(result).toEqual({ cells: [...base, other], conflicts: [] });
        const named = { ...other, labels: [{ attrs: { label: { text: '转折' } } }] };
        for (const choice of ['local', 'remote'] as const) {
            const resolved = mergeCells(base, [...base, edge], [...base, named], choice);
            expect(resolved.cells).toEqual([...base, choice === 'local' ? edge : named]);
            expect(resolved.conflicts).toHaveLength(1);
        }
    });

    it('一方删除节点而另一方刚连上线时，不会产生悬空的连线', () => {
        const linked = mergeCells([a, b], [a, b, edge], [b], 'local');
        expect(linked.conflicts).toHaveLength(1);
        expect(linked.cells).toEqual(expect.arrayContaining([a, b, edge]));
        expect(mergeCells([a, b], [a, b, edge], [b], 'remote').cells).toEqual([b]);
        expect(mergeCells([a, b], [b], [a, b, edge], 'local').cells).toEqual([b]);
    });

    it('删除与改名发生冲突时保留可供核对的文字，不自动恢复已删除节点', () => {
        const renamed = { ...a, attrs: { text: { text: '改名' } } };
        const result = mergeCells([a], [renamed], [], 'remote');
        expect(result.conflicts).toEqual([{ title: '开场', local: '改名', remote: '已删除' }]);
        expect(result.cells).toEqual([]);
    });
});
