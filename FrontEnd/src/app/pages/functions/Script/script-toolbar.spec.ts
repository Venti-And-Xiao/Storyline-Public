import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { scriptKey } from '../../service/script.service';
import { ScriptToolbar } from './script-toolbar';

const info = { ScriptName: '开场', ScriptDescription: '雨夜', isFinished: 1, isPublic: 0, isInTrashBin: 0, isOwner: true };
const response = () => Response.json({ status: 'success', data: info });

function setup() {
    const fetch = vi.fn().mockImplementation(async () => response());
    vi.stubGlobal('fetch', fetch);
    const toolbar = new ScriptToolbar(new MessageService());
    toolbar.preview = scriptKey('18446744073709551615', 'personal');
    toolbar.previewEditable = true;
    return { toolbar, fetch };
}

describe('剧本资料', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('修改草稿不改变标题，取消后重新打开会读取原值', async () => {
        const { toolbar } = setup();
        await toolbar.load(true);
        toolbar.draft.ScriptName = '草稿';
        toolbar.showInfo = false;
        expect(toolbar.info.ScriptName).toBe('开场');
        await toolbar.load(true);
        expect(toolbar.draft.ScriptName).toBe('开场');
    });

    it('资料保存保留大整数编号和公开状态，不带正文或协作快照', async () => {
        const { toolbar, fetch } = setup();
        await toolbar.load(true);
        toolbar.draft.ScriptName = '转折';
        await Promise.all([toolbar.write('save'), toolbar.write('save')]);
        expect(fetch).toHaveBeenCalledTimes(2);
        expect(fetch.mock.calls[1][0]).toContain('/api/script/personal/updateScriptInfo');
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
            scriptId: '18446744073709551615', ScriptName: '转折', ScriptDescription: '雨夜', isFinished: 1, isPublic: 0
        });
        expect(toolbar.info.ScriptName).toBe('转折');
        expect(toolbar.showInfo).toBe(false);
    });

    it('只读和已删除的剧本不提交资料，保存失败仍保留输入', async () => {
        const { toolbar, fetch } = setup();
        await toolbar.load(true);
        toolbar.previewEditable = false;
        await toolbar.write('save');
        toolbar.previewEditable = true;
        toolbar.info.isInTrashBin = 1;
        await toolbar.write('save');
        expect(fetch).toHaveBeenCalledOnce();
        toolbar.info.isInTrashBin = 0;
        toolbar.draft.ScriptName = '未提交';
        fetch.mockResolvedValueOnce(Response.json({ status: 'failed', message: '权限已撤销' }));
        await toolbar.write('save');
        expect(toolbar.showInfo).toBe(true);
        expect(toolbar.draft.ScriptName).toBe('未提交');
        expect(toolbar.info.ScriptName).toBe('开场');
    });
});
