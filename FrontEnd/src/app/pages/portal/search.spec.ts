import { Title } from '@angular/platform-browser';
import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Search } from './search';

function setup() {
    const messages = new MessageService();
    const toast = vi.spyOn(messages, 'add');
    const page = new Search(messages, new Title(document));
    const fetch = vi.fn<typeof window.fetch>();
    vi.stubGlobal('fetch', fetch);
    return { page, fetch, toast };
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('门户搜索', () => {
    it('拒绝空白关键字，对有效输入去掉两端空白并区分空结果', async () => {
        const { page, fetch, toast } = setup();
        page.keyword = '   ';
        await page.search();
        expect(fetch).not.toHaveBeenCalled();
        expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'warn' }));

        page.keyword = '  示例  ';
        fetch.mockResolvedValue(Response.json({ status: 'success', result: [] }));
        await page.search();
        expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/user\/SearchUser$/),
            expect.objectContaining({ body: JSON.stringify({ keyword: '示例' }) }));
        expect(page.searchCompleted).toBe(true);
        expect(page.results).toEqual([]);
        expect(page.loading).toBe(false);
    });

    it('切换类别后旧响应不会覆盖新结果', async () => {
        const { page, fetch, toast } = setup();
        let finishOld: (value: Response) => void;
        fetch.mockReturnValueOnce(new Promise(resolve => { finishOld = resolve; }));
        page.keyword = '查询';
        const previous = page.search();
        page.category = page.categories.find(category => category.kind === 'storyboard')!;
        page.resetResults();
        expect(fetch.mock.calls[0][1]?.signal?.aborted).toBe(true);
        expect(page.loading).toBe(false);

        const result = [{ StoryboardId: 17, StoryboardName: '分镜' }];
        fetch.mockResolvedValueOnce(Response.json({ status: 'success', result }));
        await page.search();
        expect(fetch.mock.calls[1][0]).toMatch(/\/api\/storyboard\/search$/);
        finishOld(Response.json({ status: 'success', result: [{ uid: 2 }] }));
        await previous;
        expect(page.results).toEqual(result);
        expect(toast).not.toHaveBeenCalled();
    });

    it('请求失败后清空上一轮结果并允许重试', async () => {
        const { page, fetch, toast } = setup();
        page.keyword = '示例';
        fetch.mockResolvedValueOnce(Response.json({ status: 'success', result: [{ uid: 1 }] }));
        await page.search();
        fetch.mockRejectedValueOnce(new Error('offline'));
        await page.search();
        expect(page.results).toEqual([]);
        expect(page.loading).toBe(false);
        expect(page.searchCompleted).toBe(false);
        expect(toast).toHaveBeenCalledWith(expect.objectContaining({ severity: 'error' }));

        fetch.mockResolvedValueOnce(Response.json({ status: 'failed', message: '未登录' }));
        await page.search();
        expect(page.searchCompleted).toBe(false);
        expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ detail: '未登录' }));
    });
});
