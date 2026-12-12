import type Quill from 'quill';
import * as Y from 'yjs';
import { QuillBinding } from 'y-quill';
import { WebsocketProvider } from 'y-websocket';
import { ApiService } from '../../../layout/service/api.service';
import { SaveQueue } from '../save-queue';
import { mergeSnapshot, seedScript, snapshot } from './script-document';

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

const colors = ['#0f766e', '#7c3aed', '#0369a1', '#c2410c', '#be185d', '#4338ca'];
const protocol = 'storyline-v2';
const loginToken = () => document.cookie.match(/(?:^|;\s*)token=([^;]*)/)?.[1];

// One instance per route. The editor, socket and HTTP writes all share one
// document, even if the first handshake is late or the socket reconnects.
export class ScriptSession {
    private readonly token = loginToken();
    private readonly doc = new Y.Doc();
    private readonly abort = new AbortController();
    private provider?: WebsocketProvider;
    private binding?: QuillBinding;
    private revision: string;
    private user: string;
    private renewal?: ReturnType<typeof setTimeout>;
    private remoteChanges = false;

    readonly saves = new SaveQueue(() => this.persist(), () => this.editor.selection.composing, () => this.notify());
    state: 'loading' | 'editing' | 'readonly' | 'failed' = 'loading';
    connection: 'standalone' | 'connecting' | 'connected' | 'offline' = 'standalone';
    participants = 1;
    notice = '';

    constructor(
        private readonly editor: Quill,
        readonly id: string,
        readonly scope: 'team' | 'personal',
        private readonly notify: () => void
    ) {}

    get editable() { return this.state === 'editing'; }
    get disposed() { return this.abort.signal.aborted; }
    get api() { return ApiService.getApiUrl() + '/api/script/' + this.scope + '/'; }

    checkLogin() {
        if (this.editable && this.token !== loginToken()) this.stopEditing();
        return this.editable && !this.disposed;
    }

    private async request(body?: string): Promise<ScriptResponse> {
        const path = body ? 'updateScriptContent' : 'getScriptContent?scriptId=' + this.id;
        const response = await fetch(this.api + path, {
            method: body ? 'POST' : 'GET', body, signal: AbortSignal.any([this.abort.signal, AbortSignal.timeout(30000)]),
            headers: { 'Content-Type': 'application/json', Cookies: document.cookie }
        });
        if (!response.ok) throw new Error('请求失败');
        return response.json();
    }

    async load() {
        this.editor.disable();
        this.editor.setText('', 'silent');
        try {
            const data = await this.request();
            if (this.disposed) return;
            if (this.token !== loginToken()) throw new Error('登录状态已变更');
            if (data.status !== 'success') {
                this.state = 'failed';
                this.notice = data.message || '剧本加载失败';
                return;
            }
            if (!data.editorState) {
                this.editor.setContents(this.editor.clipboard.convert({ html: data.data ?? '' }), 'silent');
            }
            if (!data.canEdit) {
                this.state = 'readonly';
                this.notice = '只读模式，当前剧本不可编辑';
                return;
            }
            if (!data.revision || !data.editorUser) throw new Error('缺少版本信息');
            this.revision = data.revision;
            this.user = data.editorUser;
            if (data.editorState) mergeSnapshot(this.doc, data.editorState);
            else seedScript(this.doc, this.editor.getContents().ops);

            // Register before the provider so a sign-out or switch in another tab
            // closes the previous account's socket before it broadcasts the edit.
            this.doc.on('update', (_update, origin) => {
                if (this.binding && origin === this.binding) {
                    this.saves.changed();
                    this.checkLogin();
                } else if (this.provider && origin === this.provider) this.remoteChanges = true;
            });
            if (data.editorTicket) this.prepareConnection(data.editorTicket);
            this.binding = new QuillBinding(this.doc.getText('quill'), this.editor, this.provider?.awareness);
            this.editor.history.clear();
            this.state = 'editing';
            this.editor.enable();
            this.provider?.connect();
        } catch {
            if (this.disposed) return;
            this.stopEditing();
            this.state = 'failed';
            this.notice = '无法加载剧本，请检查连接和服务版本后重试';
        } finally {
            if (!this.disposed) this.notify();
        }
    }

    private prepareConnection(ticket: string) {
        this.connection = 'connecting';
        const provider = this.provider = new WebsocketProvider(ApiService.getWsUrl(), 'script-' + this.id, this.doc, {
            connect: false, disableBc: true, protocols: [protocol, ticket]
        });
        provider.awareness.setLocalStateField('user', {
            id: this.user, name: '作者 ' + this.user, color: colors[this.doc.clientID % colors.length]
        });
        provider.awareness.on('change', ({ added, removed }) => {
            if (!added.length && !removed.length && provider.awareness.getStates().size === this.participants) return;
            const authors = new Set<string | number>();
            provider.awareness.getStates().forEach((state, id) => authors.add(state['user']?.id ?? id));
            const count = authors.size;
            if (this.participants === count) return;
            this.participants = count;
            this.notify();
        });
        provider.on('status', ({ status }) => {
            if (status !== 'connected') return;
            // Disconnection drops remote cursors but retains their clocks. Accept
            // the server's current presence even if a peer hasn't moved since.
            const awareness = provider.awareness;
            for (const client of awareness.meta.keys()) {
                if (client !== awareness.clientID) awareness.meta.delete(client);
            }
            awareness.setLocalState(awareness.getLocalState());
        });
        provider.on('sync', synced => {
            this.connection = synced ? 'connected' : 'offline';
            this.notify();
        });
        provider.on('connection-close', () => {
            this.connection = 'offline';
            this.notify();
        });
        this.scheduleRenewal();
    }

    private scheduleRenewal(delay = 240000) {
        clearTimeout(this.renewal);
        this.renewal = setTimeout(() => void this.renew(), delay);
    }

    // A quiet tab still needs a fresh reconnect grant. Never write HTML to
    // renew one, and never replace edits with a delayed HTTP response.
    private async renew() {
        if (!this.checkLogin()) return;
        const revision = this.revision;
        try {
            const data = await this.request();
            if (!this.editable || this.disposed) return;
            if (data.code === 'forbidden' || (data.status === 'success' &&
                (!data.canEdit || data.editorUser !== this.user || !data.editorTicket))) {
                this.stopEditing();
                return;
            }
            if (data.status !== 'success') throw new Error('续期失败');
            if (this.revision === revision) {
                this.provider.protocols = [protocol, data.editorTicket];
                if (data.revision !== revision && data.editorState) {
                    mergeSnapshot(this.doc, data.editorState);
                    this.revision = data.revision;
                }
            }
            this.scheduleRenewal();
        } catch {
            if (this.editable && !this.disposed) this.scheduleRenewal(15000);
        }
    }

    async save(includeRemote = false) {
        if (!this.checkLogin()) return false;
        this.editor.update('user');
        if (includeRemote && this.remoteChanges) this.saves.changed();
        return this.saves.flush();
    }

    private async persist() {
        for (let attempt = 0; attempt < 4; attempt++) {
            if (!this.checkLogin()) throw new Error(this.notice);
            const body = JSON.stringify({
                scriptId: this.id, Content: this.editor.root.innerHTML,
                revision: this.revision, editorState: snapshot(this.doc)
            });
            this.remoteChanges = false;
            const data = await this.request(body).catch(() => { throw new Error('网络异常，请重试保存'); });
            if (!this.checkLogin()) throw new Error(this.notice);
            if (data.status === 'success' && data.revision) {
                this.revision = data.revision;
                if (this.provider && data.editorTicket) {
                    this.provider.protocols = [protocol, data.editorTicket];
                    this.scheduleRenewal();
                }
                return;
            }
            if (data.code === 'forbidden') this.stopEditing();
            if (data.code !== 'conflict') throw new Error(data.message || '保存失败，请重试');
            if (!data.editorState || !data.revision) throw new Error('旧版正文已更改，请复制本地内容后重新打开');
            mergeSnapshot(this.doc, data.editorState);
            this.revision = data.revision;
        }
        throw new Error('其他人正在同时保存，已合并最新内容，请重试');
    }

    private stopEditing() {
        this.state = 'readonly';
        this.notice = '编辑权限或登录状态已变更，请复制未保存的内容后重新打开';
        this.editor.disable();
        this.saves.dispose();
        clearTimeout(this.renewal);
        this.binding?.destroy();
        this.provider?.destroy();
        this.binding = undefined;
        this.provider = undefined;
        (this.editor.getModule('cursors') as { clearCursors(): void })?.clearCursors();
        if (!this.disposed) this.notify();
    }

    dispose() {
        if (this.disposed) return;
        this.abort.abort();
        this.stopEditing();
        this.doc.destroy();
    }
}
