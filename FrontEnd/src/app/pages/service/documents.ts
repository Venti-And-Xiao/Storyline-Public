import { apiRequest } from './api-request';

// Keep the historical URL casing, route parameters and Flask field names here.
export const documentKinds = {
    storyline: {
        label: '故事线', field: 'Storyline', api: '/api/storyline', createApi: '/api/storylines',
        listPath: '/dashboard/StorylineList', editPath: '/functions/editStoryline',
        viewPath: '/functions/ViewStoryline', queryId: 'storylineId'
    },
    script: {
        label: '剧本', field: 'Script', api: '/api/scripts', createApi: '/api/scripts',
        listPath: '/dashboard/ScriptList', editPath: '/functions/editScript',
        viewPath: '/functions/viewScript', queryId: 'ScriptId'
    },
    storyboard: {
        label: '分镜表', field: 'Storyboard', api: '/api/storyboard', createApi: '/api/storyboard',
        listPath: '/dashboard/StoryboardList', editPath: '/functions/editStoryboard',
        viewPath: '/functions/ViewStoryboard', queryId: 'id'
    }
} as const;

export type DocumentKind = keyof typeof documentKinds;
type TeamId = string | number | bigint;

export interface DocumentItem {
    id: number | string;
    name: string;
    description?: string;
    owner: string;
    image: string;
    type: 'personal' | 'team';
    isInTrash?: boolean;
    isOwner?: boolean;
    isAdminInTeam?: boolean;
    PermissionName?: string;
}

export type DocumentScope = DocumentItem['type'] | 'all';

interface ListOptions {
    type: DocumentScope;
    teamId?: TeamId;
    status?: 'doing' | 'done';
    trash?: boolean;
}

export interface DocumentDraft {
    name: string;
    description?: string;
    cover?: string;
}

// Route IDs stay strings so that all unsigned BIGINT values round-trip.
export function isDocumentId(id: unknown): id is string {
    return typeof id === 'string' && /^[1-9][0-9]{0,19}$/.test(id) && BigInt(id) < 2n ** 64n;
}

export function canManageDocument(item: DocumentItem): boolean {
    return !!(item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧');
}

export function canEditDocument(item: DocumentItem): boolean {
    return !item.isInTrash && (canManageDocument(item) || item.PermissionName === '剧务');
}

export async function listDocuments(kind: DocumentKind, options: ListOptions, signal?: AbortSignal): Promise<DocumentItem[]> {
    const { type, teamId, status, trash } = options;
    const params = new URLSearchParams({ type });
    if (teamId != null) params.set('teamId', String(teamId));
    if (status) params.set('status', status);
    let path = documentKinds[kind].api + (trash ? '/list/trash' : '/list');
    if (kind === 'script' && trash && teamId != null) {
        path = '/api/scripts/list/team/trash';
        params.delete('type');
    }
    const result = await apiRequest<DocumentItem[]>(path + '?' + params, { signal });
    if (!Array.isArray(result.data)) throw new Error('文档列表格式错误');
    return result.data;
}

export async function createDocument(kind: DocumentKind, draft: DocumentDraft, teamId?: TeamId): Promise<void> {
    const { label, field, createApi } = documentKinds[kind];
    if (!draft.name?.trim()) throw new Error(label + '名称不能为空');
    const scope = teamId == null ? 'user' : 'team';
    await apiRequest(createApi + '/' + scope + '/create', {
        body: {
            [field + 'Name']: draft.name.trim(),
            [field + 'Description']: draft.description ?? '',
            Cover: draft.cover?.trim() || undefined,
            teamId: teamId == null ? undefined : String(teamId)
        }
    });
}

export async function changeDocumentTrash(
    kind: DocumentKind, item: Pick<DocumentItem, 'id' | 'type'>, action: 'delete' | 'restore', signal?: AbortSignal
): Promise<void> {
    const { field, api } = documentKinds[kind];
    if (kind === 'storyline' && action === 'delete') {
        await apiRequest(api + '/delete', { signal, body: { StorylineId: item.id, StorylineType: item.type } });
        return;
    }
    const scope = item.type === 'personal' ? 'user' : 'team';
    await apiRequest(api + '/' + scope + '/' + action, { signal, body: { [field + 'Id']: item.id } });
}
