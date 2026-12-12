import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { messageSync } from 'y-websocket';
import { LiveUpdates } from './live-updates';

type Access = Parameters<LiveUpdates['start']>[0];
const access = { status: 'success', canEdit: true, editorUser: '12' };
const ticket = { ...access, editorTicket: 'first' };

describe('流程图与分镜实时协作', () => {
    const sessions: LiveUpdates[] = [];
    const sockets: Socket[] = [];
    class Socket {
        readonly OPEN = 1;
        readyState = this.OPEN;
        sent: Uint8Array[] = [];
        onopen: () => void;
        onclose: () => void;
        onmessage: (event: { data: Uint8Array }) => void;
        close = vi.fn();
        constructor(public url: string, public protocols: string[]) { sockets.push(this); }
        send(data: Uint8Array) { this.sent.push(data); }
        open() {
            this.onopen();
            // Let the real provider generate the empty sync response.
            this.onmessage({ data: this.sent.find(frame => frame[0] === messageSync)! });
            this.onmessage({ data: this.sent.at(-1)! });
        }
    }

    function create(initial: Access = access, kind: 'flow' | 'board' = 'flow') {
        const refresh = vi.fn<(signal: AbortSignal) => Promise<Access>>().mockResolvedValue(initial);
        const busy = vi.fn(() => false);
        const revoked = vi.fn();
        const live = new LiveUpdates(kind, '7', { refresh, busy, revoked, notify: vi.fn() });
        sessions.push(live);
        live.start(initial);
        return { live, refresh, busy, revoked };
    }

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('WebSocket', Socket);
    });

    afterEach(() => {
        for (const live of sessions.splice(0)) live.dispose();
        sockets.length = 0;
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('无凭据时定时读取，正在编辑时推迟，网络恢复后自动重试', async () => {
        const { live, busy, refresh } = create();
        busy.mockReturnValueOnce(true);
        refresh.mockRejectedValueOnce(new Error('offline'));
        await vi.advanceTimersByTimeAsync(2500);
        expect(refresh).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(300);
        expect(live.label).toContain('重试');
        await vi.advanceTimersByTimeAsync(2500);
        expect(refresh).toHaveBeenCalledTimes(2);
        expect(live.label).toBe('定时同步');
        expect(sockets).toHaveLength(0);
    });

    it('合并刷新请求，提交时取消过期读取，销毁后不再重试', async () => {
        const { live, refresh, revoked } = create();
        let release: (data: Access) => void;
        refresh.mockImplementationOnce(() => new Promise(resolve => release = resolve));
        live.refresh();
        window.dispatchEvent(new Event('online'));
        await vi.advanceTimersByTimeAsync(100);
        live.refresh();
        live.refresh();
        await vi.advanceTimersByTimeAsync(500);
        expect(refresh).toHaveBeenCalledTimes(1);
        live.publish('r2');
        expect(refresh.mock.calls[0][0].aborted).toBe(true);
        release({ status: 'failed', code: 'forbidden' });
        refresh.mockImplementationOnce(() => new Promise(() => {}));
        await vi.advanceTimersByTimeAsync(200);
        expect(revoked).not.toHaveBeenCalled();
        expect(refresh).toHaveBeenCalledTimes(2);
        live.dispose();
        expect(refresh.mock.calls[1][0].aborted).toBe(true);
        window.dispatchEvent(new Event('focus'));
        await vi.advanceTimersByTimeAsync(30000);
        expect(refresh).toHaveBeenCalledTimes(2);
    });

    it('分镜断线后使用新凭据重连，撤销权限后关闭连接并停止刷新', async () => {
        const { live, refresh, revoked } = create(ticket, 'board');
        refresh.mockResolvedValue({ ...access, editorTicket: 'renewed' });
        expect(sockets[0].url).toMatch(/\/board-7$/);
        expect(sockets[0].protocols).toEqual(['storyline-v2', 'first']);
        sockets[0].open();
        await vi.advanceTimersByTimeAsync(100);
        expect(live.label).toContain('实时协作');
        sockets[0].onclose();
        expect(live.label).toContain('定时同步');
        await vi.advanceTimersByTimeAsync(500);
        expect(sockets[1].protocols).toEqual(['storyline-v2', 'renewed']);
        refresh.mockResolvedValueOnce({ status: 'failed', code: 'forbidden' });
        sockets[1].open();
        await vi.advanceTimersByTimeAsync(100);
        expect(revoked).toHaveBeenCalledOnce();
        expect(sockets[1].close).toHaveBeenCalled();
        refresh.mockClear();
        await vi.advanceTimersByTimeAsync(60000);
        expect(sockets).toHaveLength(2);
        expect(refresh).not.toHaveBeenCalled();
    });

    it('流程图显示他人正在编辑的节点，收到新版本通知后重新读取，离线时移除标记', async () => {
        const a = create(ticket);
        const b = create({ ...ticket, editorUser: '34' });
        const [sender, peer] = sockets;
        expect(sender.url).toMatch(/\/flow-7$/);
        sender.open();
        peer.open();
        await vi.advanceTimersByTimeAsync(100);
        b.refresh.mockClear();
        a.live.focus('node');
        peer.onmessage({ data: sender.sent.at(-1)! });
        expect(b.live.participants).toBe(2);
        expect(b.live.editorsOf('node')).toBe(1);
        a.live.publish('r2');
        peer.onmessage({ data: sender.sent.at(-1)! });
        await vi.advanceTimersByTimeAsync(100);
        expect(b.refresh).toHaveBeenCalledOnce();
        a.live.focus('other');
        peer.onmessage({ data: sender.sent.at(-1)! });
        await vi.advanceTimersByTimeAsync(100);
        expect(b.refresh).toHaveBeenCalledOnce();
        b.live.publish('r3');
        a.live.publish('r2');
        peer.onmessage({ data: sender.sent.at(-1)! });
        await vi.advanceTimersByTimeAsync(100);
        expect(b.refresh).toHaveBeenCalledTimes(2);
        peer.onclose();
        expect(b.live.participants).toBe(1);
        expect(b.live.editorsOf('node')).toBe(0);
    });
});
