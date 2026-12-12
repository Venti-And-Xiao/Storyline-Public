import type { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { BehaviorSubject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TeamMembers } from './team-members';
import { teamInfoDetail } from './teamInfoDetail';

const team = { uid: 7, teamId: '19', isInTeam: true, isAdminInTeam: true, permission: '导演' };
const member = { uid: '7', username: 'editor', name: '成员', permission: '导演', isVerified: true, showYouInThisTeam: true };

function setup() {
    const fetch = vi.fn<typeof window.fetch>();
    vi.stubGlobal('fetch', fetch);
    const messages = new MessageService();
    const toast = vi.spyOn(messages, 'add');
    const members = new TeamMembers(messages);
    members.team = team;
    return { fetch, members, toast };
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('团队详情', () => {
    it('复用路由时清空旧团队，过期响应不会覆盖当前标签', async () => {
        const { fetch } = setup();
        const queryParams = new BehaviorSubject({ teamid: '19' });
        const router = { navigate: vi.fn() };
        const page = new teamInfoDetail({ queryParams } as unknown as ActivatedRoute, router as unknown as Router);
        let finishOld: (response: Response) => void;
        fetch.mockReturnValueOnce(new Promise(resolve => { finishOld = resolve; }));
        page.ngOnInit();
        fetch.mockResolvedValueOnce(Response.json({ status: 'success', data: {
            ...team, teamName: '新团队', scriptCountAll: 4, scriptCountDone: 3
        } }));
        queryParams.next({ teamid: '22' });
        expect(fetch.mock.calls[0][1]?.signal.aborted).toBe(true);
        await vi.waitFor(() => expect(page.loading).toBe(false));
        expect(page.team?.teamId).toBe('22');
        expect(page.progress.find(group => group.label === '剧本').stages[1].percentage).toBe('75.0');
        expect(page.progress[0].stages[0].percentage).toBe('0');
        finishOld(Response.json({ status: 'success', data: { teamName: '旧团队' } }));
        await page.selectTab(6);
        expect(page.team?.teamName).toBe('新团队');
        expect(page.selectedTab).toBe(6);
        expect(fetch).toHaveBeenCalledTimes(2);
        await page.selectTab(7);
        expect(router.navigate).toHaveBeenCalledWith(['/teams/teamManagement'], { queryParams: { teamid: '22' } });
        page.ngOnDestroy();
    });

    it('禁止操作自己的职务、删除自己或更改其他成员的可见性', async () => {
        const { members, fetch } = setup();
        members.selected = member;
        expect(members.canChangeRole).toBe(false);
        await members.remove();
        await members.setVisibility({ ...member, uid: 8 }, false);
        expect(fetch).not.toHaveBeenCalled();
    });

    it('提交可见性失败时回滚界面，并允许重新提交', async () => {
        const { members, fetch, toast } = setup();
        const row = { ...member };
        fetch.mockResolvedValueOnce(Response.json({ status: 'failed', message: '成员信息已变更' }));
        await members.setVisibility(row, false);
        expect(row.showYouInThisTeam).toBe(true);
        expect(toast).toHaveBeenCalledWith(expect.objectContaining({ detail: '成员信息已变更' }));
        fetch.mockResolvedValueOnce(Response.json({ status: 'success' }));
        await members.setVisibility(row, false);
        expect(row.showYouInThisTeam).toBe(false);
        expect(JSON.parse(String(fetch.mock.calls[1][1]?.body))).toEqual({ teamId: '19', show: false });
    });

    it('管理员只发送一次邀请，普通成员不能邀请', async () => {
        const { members, fetch } = setup();
        members.username = '  editor  ';
        members.role = '编剧';
        fetch.mockResolvedValue(Response.json({ status: 'success' }));
        await Promise.all([members.invite(), members.invite()]);
        expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toEqual({
            teamId: '19', receiverId: 'editor', permissionName: '编剧'
        });
        members.team = { ...team, isAdminInTeam: false, permission: '编剧' };
        members.username = 'another';
        await members.invite();
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});
