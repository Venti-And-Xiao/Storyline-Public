import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoryboardApi } from '../../service/storyboard.service';

describe('分镜接口', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('路由参数校验保留大整数 ID，拒绝未知范围和越界编号', () => {
        const id = '18446744073709551615';
        expect(StoryboardApi.fromRoute({ id, type: 'team' })?.id).toBe(id);
        expect(StoryboardApi.fromRoute({ id, type: 'other' })).toBeUndefined();
        for (const invalid of ['0', '-1', '18446744073709551616', 'invalid', undefined]) {
            expect(StoryboardApi.fromRoute({ id: invalid, type: 'personal' })).toBeUndefined();
        }
    });

    it.each([['personal', 'user'], ['team', 'team']])('为 %s 分镜使用正确的请求路径与参数', async (type, scope) => {
        const board = StoryboardApi.fromRoute({ id: '18', type })!;
        const fetch = vi.fn().mockImplementation(async () => Response.json({ status: 'success' }));
        vi.stubGlobal('fetch', fetch);
        const signal = new AbortController().signal;
        const info = { StoryboardName: '片头' };
        await board.info(signal);
        await board.saveInfo(info, signal);
        await board.remove(signal);
        await board.shots(signal, 'rev2');
        expect(fetch.mock.calls.map(([url]) => new URL(url, window.location.origin).pathname.split('/').slice(-2).join('/')))
            .toEqual([scope + '/storyboardInfo', scope + '/updateStoryboardInfo', scope + '/delete', scope + '/getStoryboardNodes']);
        expect(fetch.mock.calls[0][0]).toContain('?storyboardId=18');
        expect(fetch.mock.calls[1][0]).toContain('?storyboardId=18');
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ ...info, StoryboardId: '18' });
        expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ StoryboardId: '18' });
        expect(fetch.mock.calls[3][0]).toContain('?storyboardId=18&revision=rev2');
    });
});
