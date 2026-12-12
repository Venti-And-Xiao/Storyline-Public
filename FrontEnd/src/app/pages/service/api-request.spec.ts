import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiJson, apiRequest } from './api-request';

describe('Flask 请求', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('只向项目接口发送登录信息，未指定请求体时仍可以发送 POST', async () => {
        const fetch = vi.fn().mockImplementation(async () => Response.json({ status: 'success' }));
        vi.stubGlobal('fetch', fetch);
        await expect(apiRequest('https://example.com/api/user')).rejects.toThrow('接口路径无效');
        expect(fetch).not.toHaveBeenCalled();
        await apiRequest('/api/team/requirementsforitems/delete?teamId=2&id=5', { method: 'POST' });
        expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'POST', cache: 'no-store', redirect: 'error' });
        expect(fetch.mock.calls[0][1].headers.get('Cookies')).toBe(document.cookie);
    });

    it('协作可读取冲突快照，普通页面收到明确的错误提示', async () => {
        const conflict = { status: 'failed', code: 'conflict', message: '请核对', revision: 'v2', data: [] };
        const fetch = vi.fn().mockImplementation(async () => Response.json(conflict));
        vi.stubGlobal('fetch', fetch);
        await expect(apiJson('/api/storyline/save')).resolves.toEqual(conflict);
        await expect(apiRequest('/api/storyline/save')).rejects.toThrow('请核对');
        fetch.mockResolvedValueOnce(new Response('upstream error', { status: 503 }));
        await expect(apiRequest('/api/storyline/list')).rejects.toThrow('服务器响应异常');
    });
});
