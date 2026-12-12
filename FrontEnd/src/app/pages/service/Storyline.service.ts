import { apiJson, apiRequest } from './api-request';

export type StorylineKey = { StorylineId: string; StorylineType: string };

export interface Storyline extends StorylineKey {
    StorylineName: string;
    StorylineDescription: string;
    coverUrl: string;
    isStorylineFinished: number;
    isStorylinePublic: number;
    isStorylineInTrashBin: number;
}

export interface FlowResponse {
    status: string;
    code?: string;
    message?: string;
    revision?: string;
    data?: string | null;
    StorylineName?: string;
    unchanged?: boolean;
    editorUser?: string;
    editorTicket?: string;
    canEdit?: boolean;
    isInTrash: boolean | number;
    isOwner?: boolean;
    isAdminInTeam?: boolean;
    PermissionName?: string;
}

const base = '/api/storyline/';

export function loadFlow(key: StorylineKey, signal: AbortSignal, revision?: string) {
    const query = new URLSearchParams(key);
    if (revision) query.set('revision', revision);
    return apiJson<FlowResponse>(base + 'load?' + query, { signal });
}

export function saveFlow(key: StorylineKey, revision: string, cells: object[], signal: AbortSignal) {
    return apiJson<FlowResponse>(base + 'save', {
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
        body: { ...key, revision, data: JSON.stringify({ cells }) }
    });
}

export function readStorylineInfo(key: StorylineKey, signal: AbortSignal) {
    return apiRequest<Storyline>(base + 'get/info?' + new URLSearchParams(key), { signal });
}

export function writeStorylineInfo(key: StorylineKey, info: Storyline, signal: AbortSignal) {
    return apiRequest(base + 'save/info', { body: { ...info, ...key }, signal });
}
