import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { canEditDocument, canManageDocument, type DocumentItem } from '../service/documents';
import { DocumentList } from './document-list';

const personal: DocumentItem = { id: 1, name: '开场', owner: '小陈', image: '', type: 'personal', isOwner: true };
const team: DocumentItem = { id: 2, name: '第一场', description: '黎明', owner: '海风剧组', image: '', type: 'team', PermissionName: '编剧' };
const success = (data: DocumentItem[] = []) => Response.json({ status: 'success', data });

function setup() {
    const fetch = vi.fn().mockImplementation(async () => success());
    vi.stubGlobal('fetch', fetch);
    const navigate = vi.fn();
    const add = vi.fn();
    TestBed.configureTestingModule({ providers: [
        { provide: Router, useValue: { navigate } }, { provide: MessageService, useValue: { add } }
    ] });
    const list = TestBed.runInInjectionContext(() => new DocumentList());
    list.kind = 'script';
    return { list, fetch, navigate, add };
}

describe('个人与剧组的文档列表', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('快速切换后旧响应不会覆盖团队数据，搜索与清空只使用当前范围', async () => {
        const { list, fetch } = setup();
        let complete: (r: Response) => void;
        fetch.mockImplementationOnce(() => new Promise(resolve => complete = resolve))
            .mockResolvedValueOnce(success([team]));
        list.scope = 'personal';
        const slow = list.reload();
        list.scope = 'team';
        list.filter('海风');
        await list.reload();
        expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
        complete(success([personal]));
        await slow;
        expect(list.matches()).toEqual([team]);
        list.first = 9;
        list.filter('开场');
        expect(list.first).toBe(0);
        expect(list.matches()).toEqual([]);
        list.filter('');
        expect(list.matches()).toEqual([team]);
    });

    it('剧组按描述搜索，切换回收站复用原有剧本接口，恢复后保留查询', async () => {
        const { list, fetch } = setup();
        list.team = { teamId: '19', isInTeam: true, permission: '编剧' };
        list.scope = 'team';
        list.status = 'doing';
        fetch.mockResolvedValueOnce(success([team]));
        await list.reload();
        list.filter('黎明');
        expect(list.matches()).toEqual([team]);
        expect(fetch.mock.calls[0][0]).toContain('/api/scripts/list?type=team&teamId=19&status=doing');
        list.status = 'trash';
        await list.reload();
        await list.save({ ...team, PermissionName: undefined, isInTrash: true });
        expect(fetch.mock.calls[1][0]).toContain('/api/scripts/list/team/trash?teamId=19');
        expect(fetch.mock.calls[2][0]).toContain('/api/scripts/team/restore');
        expect(fetch.mock.calls[3][0]).toBe(fetch.mock.calls[1][0]);
        expect(list.search()).toBe('黎明');
    });

    it('拒绝无权编辑的角色，废纸篓中的文档只允许管理', () => {
        expect(canEditDocument({ ...team, PermissionName: '演员' })).toBe(false);
        expect(canEditDocument({ ...team, PermissionName: '剧务' })).toBe(true);
        expect(canManageDocument({ ...team, PermissionName: '剧务' })).toBe(false);
        expect(canEditDocument({ ...personal, isInTrash: true })).toBe(false);
        expect(canManageDocument({ ...personal, isInTrash: true })).toBe(true);
    });

    it('服务器拒绝时保留草稿，重试不重复提交，创建个人分镜后同步选中范围', async () => {
        const { list, fetch, add } = setup();
        list.kind = 'storyboard';
        list.scope = 'team';
        list.dialogOpen = true;
        list.draft = { name: '雨夜', cover: '/cover.jpg' };
        fetch.mockResolvedValueOnce(Response.json({ status: 'failed', message: '创建受限' }));
        await list.save();
        expect(list.dialogOpen).toBe(true);
        expect(list.draft.name).toBe('雨夜');
        expect(add).toHaveBeenCalledWith(expect.objectContaining({ detail: '创建受限' }));
        await Promise.all([list.save(), list.save()]);
        expect(fetch).toHaveBeenCalledTimes(3);
        expect(fetch.mock.calls[1][0]).toContain('/api/storyboard/user/create');
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
            StoryboardName: '雨夜', StoryboardDescription: '', Cover: '/cover.jpg'
        });
        expect(fetch.mock.calls[2][0]).toContain('/api/storyboard/list?type=all');
        expect(list.scope).toBe('all');
        expect(list.dialogOpen).toBe(false);
    });

    it('创建团队故事线使用正确的接口和团队编号，删除操作保留类型', async () => {
        const { list, fetch } = setup();
        list.team = { teamId: '19', isInTeam: true, permission: '编剧' };
        list.scope = 'team';
        list.kind = 'storyline';
        list.draft = { name: '开场' };
        await list.save();
        expect(fetch.mock.calls[0][0]).toContain('/api/storylines/team/create');
        expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ StorylineName: '开场', StorylineDescription: '', teamId: '19' });
        await list.save(team);
        expect(fetch.mock.calls[2][0]).toContain('/api/storyline/delete');
        expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ StorylineId: 2, StorylineType: 'team' });
    });

    it.each([
        ['script', 'viewScript', 'ScriptId', 'ScriptList'],
        ['storyline', 'ViewStoryline', 'storylineId', 'StorylineList'],
        ['storyboard', 'ViewStoryboard', 'id', 'StoryboardList']
    ] as const)('保留 %s 预览路由的大小写、编号及原页面', (kind, path, id, ref) => {
        const { list, navigate } = setup();
        list.kind = kind;
        list.inTrash = true;
        list.open(team);
        expect(navigate).toHaveBeenCalledWith(['/functions/' + path], {
            queryParams: { [id]: 2, type: 'team', reference: '/dashboard/' + ref + 'Trash' }
        });
    });
});
