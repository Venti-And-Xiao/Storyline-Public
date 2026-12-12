import { WebsocketProvider } from 'y-websocket';
import * as Y from 'yjs';
import { ApiService } from '../../layout/service/api.service';

interface Access {
    status: string;
    code?: string;
    canEdit?: boolean;
    editorUser?: string;
    editorTicket?: string | null;
}

interface Options {
    refresh: (signal: AbortSignal) => Promise<Access>;
    busy: () => boolean;
    notify: () => void;
    revoked: () => void;
}

const currentLogin = () => document.cookie.match(/(?:^|;\s*)token=([^;]*)/)?.[1];

// A room only announces presence and committed revisions. Never take a peer's
// diagram or rows as authoritative. GET rechecks membership and the revision,
// including on reconnect and when the optional socket service is unavailable.
export class LiveUpdates {
    private readonly login = currentLogin();
    private stopped = false;
    private readonly resume = () => this.refresh();
    private readonly visible = () => { if (!document.hidden) this.refresh(); };
    private provider?: WebsocketProvider;
    private user?: string;
    private timer?: ReturnType<typeof setTimeout>;
    private reading?: AbortController;
    private pending = false;
    private connected = false;
    private sequence = 0;
    private failed = false;
    private focused = new Map<string, Set<string>>();
    participants = 1;

    constructor(private kind: 'flow' | 'board', private id: string, private options: Options) {}

    get label() {
        if (this.failed) return '同步失败，正在重试';
        if (!this.provider) return '定时同步';
        return this.connected ? '实时协作 · ' + this.participants + ' 人在线' : '正在连接 · 定时同步';
    }

    start(initial: Access) {
        this.user = initial.editorUser;
        if (!this.checkLogin() || !this.authorized(initial)) return;
        window.addEventListener('online', this.resume);
        window.addEventListener('focus', this.resume);
        document.addEventListener('visibilitychange', this.visible);
        this.schedule();
    }

    checkLogin() {
        if (this.stopped) return false;
        if (this.login !== currentLogin()) return this.revoke();
        return true;
    }

    private revoke(): false {
        this.dispose();
        this.options.revoked();
        return false;
    }

    private authorized(data: Access) {
        if (data.code === 'forbidden' || data.status === 'success' &&
            (!data.canEdit || data.editorUser !== this.user)) return this.revoke();
        if (data.status !== 'success') throw new Error('同步失败');
        if (!data.editorTicket) this.disconnect();
        else if (this.provider) this.provider.protocols = ['storyline-v2', data.editorTicket];
        else this.connect(data.editorTicket);
        return true;
    }

    private connect(ticket: string) {
        const doc = new Y.Doc();
        try {
            const provider = this.provider = new WebsocketProvider(ApiService.getWsUrl(), this.kind + '-' + this.id, doc, {
                connect: false, disableBc: true, protocols: ['storyline-v2', ticket]
            });
            const awareness = provider.awareness;
            const seen = new Map<number, string>();
            awareness.setLocalState({ user: this.user });
            provider.on('status', ({ status }) => {
                if (status !== 'connected') return;
                // Reaccept idle peers after disconnect cleared their cursors.
                for (const client of awareness.meta.keys()) {
                    if (client !== awareness.clientID) awareness.meta.delete(client);
                }
                awareness.setLocalState(awareness.getLocalState());
            });
            provider.on('sync', synced => {
                this.connected = synced;
                if (synced) this.refresh();
                this.options.notify();
            });
            provider.on('connection-close', () => {
                this.connected = false;
                if (this.provider === provider) this.refresh();
            });
            awareness.on('change', ({ added, updated, removed }, origin) => {
                if (origin === 'local' || this.provider !== provider) return;
                const users = new Set<string>();
                this.focused.clear();
                awareness.getStates().forEach((state, client) => {
                    const user = state['user'];
                    const focus = state['focus'];
                    if (typeof user !== 'string') return;
                    users.add(user);
                    if (client === awareness.clientID || typeof focus !== 'string') return;
                    if (!this.focused.has(focus)) this.focused.set(focus, new Set());
                    this.focused.get(focus).add(user);
                });
                this.participants = users.size;
                this.options.notify();
                for (const id of removed) seen.delete(id);
                for (const id of [...added, ...updated]) {
                    const revision = awareness.getStates().get(id)?.['revision'];
                    if (typeof revision === 'string' && seen.get(id) !== revision) {
                        seen.set(id, revision);
                        this.refresh();
                    }
                }
            });
            provider.connect();
        } catch {
            // Misconfigured or unsupported sockets must not prevent HTTP saves.
            if (this.provider) this.disconnect();
            else doc.destroy();
        }
    }

    editorsOf(id: string) { return this.focused.get(id)?.size ?? 0; }

    focus(id?: string) {
        if (this.provider && this.checkLogin()) this.provider.awareness.setLocalStateField('focus', id ?? null);
    }

    publish(revision: string) {
        if (!this.checkLogin()) return;
        // A read begun before this commit could otherwise paint the old response.
        if (this.reading) {
            this.pending = true;
            this.reading.abort();
        }
        // An undo can reproduce our previous hash after another author's save.
        this.provider?.awareness.setLocalStateField('revision', revision + '.' + ++this.sequence);
    }

    refresh() {
        if (!this.checkLogin()) return;
        if (this.reading) this.pending = true;
        else this.schedule(100);
    }

    private schedule(delay = this.connected && !this.failed ? 30000 : 2500) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => void this.read(), delay);
    }

    private async read() {
        if (!this.checkLogin()) return;
        if (this.options.busy()) return this.schedule(300);
        const request = this.reading = new AbortController();
        const signal = AbortSignal.any([request.signal, AbortSignal.timeout(15000)]);
        try {
            const data = await this.options.refresh(signal);
            if (request.signal.aborted || !this.checkLogin() || !this.authorized(data)) return;
            this.failed = false;
        } catch {
            if (!request.signal.aborted) this.failed = true;
        } finally {
            this.reading = undefined;
            if (!this.stopped) {
                this.options.notify();
                this.schedule(this.pending ? 100 : undefined);
                this.pending = false;
            }
        }
    }

    private disconnect() {
        const provider = this.provider;
        this.provider = undefined;
        provider?.destroy();
        provider?.doc.destroy();
        this.focused.clear();
        this.connected = false;
        this.participants = 1;
    }

    dispose() {
        this.stopped = true;
        window.removeEventListener('online', this.resume);
        window.removeEventListener('focus', this.resume);
        document.removeEventListener('visibilitychange', this.visible);
        clearTimeout(this.timer);
        this.reading?.abort();
        this.disconnect();
    }
}
