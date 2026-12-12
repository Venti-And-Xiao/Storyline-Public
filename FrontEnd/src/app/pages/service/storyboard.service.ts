import { isDocumentId } from './documents';
import { apiJson } from './api-request';

export interface Storyboard {
    StoryboardId?: number;
    StoryboardName?: string;
    StoryboardDescription?: string;
    coverUrl?: string;
    isInTrashBin?: boolean;
    isFinished?: boolean;
    isPublic?: boolean;
}

export interface Shot {
    StoryboardNodeId?: string;
    ShotNumber?: string | number;
    CameraMotion?: string;
    Shots?: string;
    LengthOfTime?: string;
    Music?: string;
    DescriptionOfTheShots?: string;
    HumanAudio?: string;
    VideoUrl?: string;
    precursor?: string;
    successor?: string;
}

export interface ShotAnchor {
    ShotNumber: string;
    precursor: string;
    DescriptionOfTheShots?: string;
}

export type ShotAction = 'insertStoryboardNode' | 'updateStoryboardNodeContent' | 'moveStoryboardNode' | 'deleteStoryboardNode';

interface BoardResponse {
    status: string;
    code?: string;
    message?: string;
}

export interface ShotResponse extends BoardResponse {
    data?: Shot[];
    revision?: string;
    unchanged?: boolean;
    canEdit?: boolean;
    editorUser?: string;
    editorTicket?: string | null;
}

export class StoryboardApi {
    private constructor(readonly id: string, readonly type: 'personal' | 'team') {}

    static fromRoute(params: Record<string, unknown>) {
        const id = params['id'];
        const type = params['type'];
        if (type !== 'personal' && type !== 'team') return undefined;
        if (!isDocumentId(id)) return undefined;
        return new StoryboardApi(id, type);
    }

    info(signal: AbortSignal) {
        return this.request<BoardResponse & { data?: Storyboard }>('storyboardInfo', signal);
    }

    saveInfo(info: Storyboard, signal: AbortSignal) {
        return this.request<BoardResponse>('updateStoryboardInfo', signal, { ...info, StoryboardId: this.id });
    }

    remove(signal: AbortSignal) {
        return this.request<BoardResponse>('delete', signal, { StoryboardId: this.id });
    }

    shots(signal: AbortSignal, revision = '') {
        return this.request<ShotResponse>('getStoryboardNodes', signal, undefined, revision);
    }

    change(action: ShotAction, fields: Shot & { base?: Shot }, revision: string, signal: AbortSignal) {
        return this.request<ShotResponse>(action, signal, { ...fields, StoryboardId: this.id, revision });
    }

    private request<T extends BoardResponse>(action: string, signal: AbortSignal, body?: object, revision?: string) {
        const scope = this.type === 'personal' ? 'user' : 'team';
        const query = new URLSearchParams();
        if (!body || action === 'updateStoryboardInfo') query.set('storyboardId', this.id);
        if (revision) query.set('revision', revision);
        const path = '/api/storyboard/' + scope + '/' + action;
        // Callers handle permission changes and conflict snapshots returned by the server.
        return apiJson<T>(query.size ? path + '?' + query : path, {
            body,
            signal: AbortSignal.any([signal, AbortSignal.timeout(30000)])
        });
    }
}
