import type { Cell } from '@antv/x6';

interface Access {
    isInTrash: boolean | number;
    isOwner?: boolean;
    isAdminInTeam?: boolean;
    PermissionName?: string;
}

export function canEdit(data: Access) {
    return Number(data.isInTrash) === 0 && (data.isOwner === true || data.isAdminInTeam === true ||
        data.PermissionName === '剧务' || data.PermissionName === '编剧');
}

export function readCells(raw: string | null): Cell.Properties[] {
    if (raw === null) return [];
    const doc = JSON.parse(raw);
    const cells = Array.isArray(doc) ? doc : doc?.cells;
    if (!Array.isArray(cells)) throw new Error('无法识别故事线数据，请检查原文件');
    // Older versions sometimes persisted editor and hover tools along with the cells.
    for (const cell of cells) delete cell.tools;
    return cells;
}
