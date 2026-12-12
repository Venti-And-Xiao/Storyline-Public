import { afterEach, describe, expect, it, vi } from 'vitest';
import Quill from 'quill';
import * as Y from 'yjs';
import { mergeSnapshot, seedScript, snapshot } from './script-document';
import { ScriptSession } from './script-session';

const initial = {
    status: 'success', data: '<p><strong>序幕</strong></p>', canEdit: true,
    revision: 'original', editorUser: '12', editorState: null
};
const response = (data: unknown) => ({ ok: true, json: async () => data });

describe('剧本协作', () => {
    const sessions: ScriptSession[] = [];
    function create() {
        const editor = new Quill(document.body.appendChild(document.createElement('div')), {
            modules: { history: { userOnly: true } }
        });
        const session = new ScriptSession(editor, '12', 'team', vi.fn());
        sessions.push(session);
        return { editor, session };
    }

    afterEach(() => {
        for (const session of sessions.splice(0)) session.dispose();
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('同时打开富文本，各自输入后反复合并，原文和新增文字都只出现一次', () => {
        const a = new Y.Doc();
        const b = new Y.Doc();
        for (const doc of [a, b]) seedScript(doc, [{ insert: '开场', attributes: { bold: true } }, { insert: '\n' }]);
        a.getText('quill').insert(0, '甲');
        b.getText('quill').insert(2, '乙', {});
        for (let i = 0; i < 3; i++) {
            mergeSnapshot(b, snapshot(a));
            mergeSnapshot(a, snapshot(b));
        }
        expect(a.getText('quill').toString()).toBe('甲开场乙\n');
        expect(b.getText('quill').toDelta()).toEqual(a.getText('quill').toDelta());
        expect(a.getText('quill').toDelta()).toContainEqual({ insert: '开场', attributes: { bold: true } });
        a.destroy();
        b.destroy();
    });

    it('清空长篇剧本，重开并接收断线前的旧副本也不会恢复已删除的正文', () => {
        const a = new Y.Doc();
        const b = new Y.Doc();
        const text = '第一幕🎬'.repeat(20000);
        seedScript(a, [{ insert: text + '\n' }]);
        const previous = snapshot(a);
        mergeSnapshot(b, previous);
        expect(b.getText('quill').toString()).toBe(text + '\n');
        a.getText('quill').delete(0, text.length);
        mergeSnapshot(b, snapshot(a));
        mergeSnapshot(b, previous);
        expect(b.getText('quill').toString()).toBe('\n');
        a.destroy();
        b.destroy();
    });

    it('没有实时连接也能合并两个标签页的修改，再次打开保留格式与双方输入', async () => {
        let record = { ...initial };
        const http = vi.fn(async (_url, options) => {
            if (!options.body) return response(record);
            const body = JSON.parse(options.body);
            if (body.revision !== record.revision) return response({ ...record, status: 'failed', code: 'conflict' });
            record = { ...record, revision: record.revision + '1', editorState: body.editorState, data: body.Content };
            return response({ status: 'success', revision: record.revision });
        });
        vi.stubGlobal('fetch', http);
        const a = create(), b = create();
        await Promise.all([a.session.load(), b.session.load()]);
        expect(a.session.editable).toBe(true);
        expect(b.session.saves.dirty).toBe(false);
        a.editor.insertText(0, '甲', 'user');
        b.editor.insertText(2, '乙', 'user');
        expect(await a.session.save()).toBe(true);
        expect(await b.session.save()).toBe(true);
        expect(http).toHaveBeenCalledTimes(5); // Two reads, save, conflict, merged save
        const c = create();
        await c.session.load();
        expect(c.editor.getText()).toBe('甲序幕乙\n');
        expect(c.editor.getFormat(1, 1)['bold']).toBe(true);
        expect(c.editor.root.innerHTML).toBe(record.data);
    });

    it('空闲页面不写入，中文组词期间延迟自动保存，失败后可重试', async () => {
        vi.useFakeTimers();
        const http = vi.fn().mockResolvedValueOnce(response(initial)).mockRejectedValueOnce(new Error())
            .mockResolvedValueOnce(response({ status: 'success', revision: 'saved' }));
        vi.stubGlobal('fetch', http);
        const { editor, session } = create();
        await session.load();
        await vi.advanceTimersByTimeAsync(60000);
        expect(http).toHaveBeenCalledTimes(1);
        editor.selection.composing = true;
        editor.insertText(0, '中文', 'user');
        await vi.advanceTimersByTimeAsync(2000);
        expect(http).toHaveBeenCalledTimes(1);
        editor.selection.composing = false;
        await vi.advanceTimersByTimeAsync(2000);
        expect(session.saves.dirty).toBe(true);
        expect(session.saves.error).toContain('重试');
        expect(await session.save()).toBe(true);
        expect(session.saves.dirty).toBe(false);
    });

    it('权限被收回后停止写入，保留未保存的正文供复制', async () => {
        const http = vi.fn().mockResolvedValueOnce(response(initial))
            .mockResolvedValueOnce(response({ status: 'failed', code: 'forbidden' }));
        vi.stubGlobal('fetch', http);
        const { editor, session } = create();
        await session.load();
        editor.insertText(0, '草稿', 'user');
        expect(await session.save()).toBe(false);
        expect(editor.isEnabled()).toBe(false);
        expect(editor.getText()).toContain('草稿');
        expect(session.saves.dirty).toBe(true);
        expect(await session.save()).toBe(false);
        expect(http).toHaveBeenCalledTimes(2);
    });

    it('旧版正文发生变化且没有可合并的快照时，中止覆盖并保留本地草稿', async () => {
        const http = vi.fn().mockResolvedValueOnce(response(initial)).mockResolvedValueOnce(response({
            status: 'failed', code: 'conflict', data: '旧版更新', revision: 'changed', editorState: null
        }));
        vi.stubGlobal('fetch', http);
        const { editor, session } = create();
        await session.load();
        editor.insertText(0, '本地', 'user');
        expect(await session.save()).toBe(false);
        expect(editor.getText()).toBe('本地序幕\n');
        expect(session.saves.error).toContain('复制');
        expect(http).toHaveBeenCalledTimes(2);
    });

    it('空闲时只读续期，断线重连使用新凭据，撤销编辑权限后停止重连', async () => {
        vi.useFakeTimers();
        const sockets: Socket[] = [];
        class Socket {
            onclose: () => void;
            onopen: () => void;
            close() {}
            send() {}
            constructor(public url: string, public protocols: string[]) { sockets.push(this); }
        }
        vi.stubGlobal('WebSocket', Socket);
        const http = vi.fn().mockResolvedValueOnce(response({ ...initial, editorTicket: 'first' }))
            .mockResolvedValueOnce(response({ ...initial, editorTicket: 'second' }))
            .mockResolvedValueOnce(response({ status: 'success', data: initial.data, canEdit: false }));
        vi.stubGlobal('fetch', http);
        const { session } = create();
        await session.load();
        expect(sockets[0].protocols).toEqual(['storyline-v2', 'first']);
        await vi.advanceTimersByTimeAsync(240000);
        sockets[0].onclose();
        await vi.advanceTimersByTimeAsync(1000);
        expect(sockets[1].protocols).toEqual(['storyline-v2', 'second']);
        await vi.advanceTimersByTimeAsync(240000);
        expect(session.editable).toBe(false);
        expect(http.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'GET', 'GET']);
        expect(sockets).toHaveLength(2);
    });

    it('旧页面的回包不能覆盖新剧本', async () => {
        let release: (value: unknown) => void;
        vi.stubGlobal('fetch', vi.fn().mockReturnValueOnce(new Promise(resolve => release = resolve)));
        const { editor, session } = create();
        const loading = session.load();
        session.dispose();
        editor.setText('新剧本');
        release(response(initial));
        await loading;
        expect(editor.getText()).toBe('新剧本\n');
    });
});
