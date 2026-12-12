import { describe, expect, it } from 'vitest';
import { canEdit, readCells } from './document';

describe('故事线文档', () => {
    it('只允许有编辑权限且不在回收站中的故事线写入', () => {
        expect(canEdit({ isInTrash: false, isOwner: true })).toBe(true);
        expect(canEdit({ isInTrash: 0, PermissionName: '编剧' })).toBe(true);
        expect(canEdit({ isInTrash: 1, isAdminInTeam: true })).toBe(false);
        expect(canEdit({ isInTrash: 0, PermissionName: '演员' })).toBe(false);
    });

    it('区分空白新文档和损坏的数据，避免用空图覆盖旧内容', () => {
        expect(readCells(null)).toEqual([]);
        expect(() => readCells('{"cells":{}}')).toThrow();
        expect(() => readCells('{"cells":')).toThrow();
    });

    it('保留旧图中的坐标、端口、节点和连线，移除临时工具', () => {
        const node = { shape: 'custom-rect', id: 'A', position: { x: -45, y: 80 }, ports: { items: [{ id: 'out' }] } };
        const edge = { shape: 'edge', source: { cell: 'A', port: 'out' }, target: { cell: 'B' } };
        const cells = [{ ...node, tools: ['node-editor'] }, { ...edge, tools: ['button-remove'] }];
        expect(readCells(JSON.stringify({ cells }))).toEqual([node, edge]);
        expect(readCells(JSON.stringify(cells))).toEqual([node, edge]);
    });
});
