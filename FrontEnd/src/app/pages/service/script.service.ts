import { isDocumentId } from './documents';
import { apiJson, apiRequest } from './api-request';

export interface ScriptKey {
    id: string;
    scope: 'personal' | 'team';
}

export interface ScriptInfo {
    ScriptName: string;
    ScriptDescription?: string;
    coverUrl?: string;
    isInTrashBin: boolean | number;
    isFinished: boolean | number;
    isPublic: boolean | number;
    isOwner?: boolean;
    isAdminInTeam?: boolean;
    PermissionName?: string;
}

interface ScriptResponse {
    status: string;
    message?: string;
    code?: string;
    data?: string;
    canEdit?: boolean;
    editorUser?: string;
    editorState?: string;
    editorTicket?: string;
    revision?: string;
}

export function scriptKey(id: string | null, scope: string | null): ScriptKey | undefined {
    if (!isDocumentId(id)) return undefined;
    return scope === 'team' || scope === 'personal' ? { id, scope } : undefined;
}

const base = (key: ScriptKey) => '/api/script/' + key.scope + '/';

export function scriptContent(key: ScriptKey, signal: AbortSignal, body?: object) {
    const path = body ? 'updateScriptContent' : 'getScriptContent?scriptId=' + key.id;
    return apiJson<ScriptResponse>(base(key) + path, {
        body, signal: AbortSignal.any([signal, AbortSignal.timeout(30000)])
    });
}

export async function readScriptInfo(key: ScriptKey, signal: AbortSignal) {
    const { data } = await apiRequest<ScriptInfo>(base(key) + 'getScriptInfo?scriptId=' + key.id, { signal });
    return data;
}

export function writeScriptInfo(key: ScriptKey, info: ScriptInfo, signal: AbortSignal) {
    if (!info.ScriptName?.trim()) throw new Error('剧本名称不能为空');
    return apiRequest(base(key) + 'updateScriptInfo', {
        signal,
        body: {
            scriptId: key.id, ScriptName: info.ScriptName.trim(), ScriptDescription: info.ScriptDescription,
            cover: info.coverUrl, isFinished: Number(info.isFinished), isPublic: Number(info.isPublic)
        }
    });
}
