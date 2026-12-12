import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { canManageRequirements, readRequirement, requirementBody } from './requirements';
import { TeamRequirements } from './team-requirements';

const response = (data: object) => ({ ok: true, json: async () => data });
const item = { id: 8, ItemName: '工作灯', ItemNumber: 2, price: '45', status: '3', MeansOfPaymentsValue: '2',
    RequirementDescription: '调光', contact: '剧务' };

describe('剧组需求管理', () => {
    afterEach(() => vi.unstubAllGlobals());

    function open() {
        const panel = new TeamRequirements(new MessageService());
        panel.kind = 'item';
        panel.teamId = '3';
        panel.editable = true;
        return panel;
    }

    it('物品详情中的数字字符串转换成选项值，保存时按后端字段名提交', async () => {
        const fetch = vi.fn()
            .mockResolvedValueOnce(response({ status: 'success', data: item }))
            .mockResolvedValueOnce(response({ status: 'success' }))
            .mockResolvedValueOnce(response({ status: 'success', data: [] }));
        vi.stubGlobal('fetch', fetch);
        const panel = open();
        await panel.edit(8);
        expect(panel.draft).toMatchObject({ payment: 2, status: 3 });
        await Promise.all([panel.save(), panel.save()]);
        expect(fetch).toHaveBeenCalledTimes(3);
        expect(fetch.mock.calls[1][0]).toContain('/requirementsforitems/update?teamId=3&id=8');
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
            ItemName: '工作灯', ItemNumber: 2, price: '45', Status: 3, MeansOfPayments: 2, RequirementDescription: '调光', contact: '剧务'
        });
        expect(panel.editing).toBe(false);
        panel.add();
        expect(panel.draft).toEqual({ status: 1, payment: 1 });
    });

    it('人才需求使用独立的职位、薪资和状态字段', () => {
        const draft = readRequirement({ id: 1, position: '剪辑', salary: 800, SurplusNumber: 2, conditionValue: '2', MeansOfPaymentsValue: 1 });
        expect(requirementBody('talent', draft, '3')).toMatchObject({
            teamId: '3', position: '剪辑', salary: 800, SurplusNumber: 2, condition: 2, MeansOfPayments: 1
        });
    });

    it('加载详情失败不能把上一份草稿提交到其他记录', async () => {
        const fetch = vi.fn().mockResolvedValue(response({ status: 'failed', message: '需求不存在' }));
        vi.stubGlobal('fetch', fetch);
        const panel = open();
        panel.draft = readRequirement(item);
        await panel.edit(2);
        expect(panel.editing).toBe(false);
        await panel.save();
        expect(fetch).toHaveBeenCalledOnce();
    });

    it('提交失败时保留草稿，允许用户重试', async () => {
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
        const panel = open();
        panel.add();
        panel.draft.name = '摄影机';
        await panel.save();
        expect(panel.busy).toBe(false);
        expect(panel.editing).toBe(true);
        expect(panel.draft.name).toBe('摄影机');
    });

    it('未获需求维护权限时不会发送写请求', async () => {
        expect(canManageRequirements('人事管理员')).toBe(true);
        expect(canManageRequirements('剧务')).toBe(false);
        const fetch = vi.fn();
        vi.stubGlobal('fetch', fetch);
        const panel = open();
        panel.editable = false;
        panel.confirmDelete(readRequirement(item));
        await panel.save();
        expect(fetch).not.toHaveBeenCalled();
    });
});
