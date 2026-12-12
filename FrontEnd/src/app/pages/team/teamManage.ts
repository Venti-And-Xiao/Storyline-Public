import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { marked } from 'marked';
import { QuillEditorComponent } from 'ngx-quill';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { Base64 } from '../../../base64';
import { apiRequest } from '../service/api-request';
import { invitation } from '../service/invitation.service';
import { canManageRequirements } from './requirements';
import { TeamRequirements } from './team-requirements';

type Action = 'open' | 'leaving' | 'info' | 'visibility' | 'application' | 'invitations';

interface TeamInfo {
    permission: string;
    isAMemberOfTeam?: boolean; // Legacy field set only for admins.
    teamName: string;
    teamDescription: string;
    teamAvatar: string;
    theEmailOfTeam: string;
    thePhoneOfTeam: string;
    theWechatOfTeam: string;
    location: string;
    teamIntroduce: string;
}

interface Application {
    RepresentativeWorksOfTeam: string;
    theHistoryOfTheTeam: string;
    SocialMediaOfTheTeam: string;
}

@Component({
    selector: 'app-team-management',
    imports: [
        TabList, Tabs, Tab, NgIf, FormsModule, IconField, InputIcon, InputText, TableModule,
        Tag, Button, Textarea, ToastModule, Dialog, CheckboxModule, QuillEditorComponent, TeamRequirements
    ],
    templateUrl: './teamManage.html',
    providers: [MessageService]
})
export class teamManagement implements OnInit, OnDestroy {
    private routeChanges?: Subscription;
    private lifetime = new AbortController();
    teamId = '';
    data?: TeamInfo;
    teamIntro = '';
    preview = '';
    selectedTab = 5;
    invitations: invitation[] = [];
    visible?: boolean;
    status = '';
    rejectedReason = '';
    application: Application;
    leaving?: 'delete' | 'exit';
    busy: Partial<Record<Action, boolean>> = {};

    readonly contacts = [
        { key: 'theEmailOfTeam', label: '联系邮箱', icon: 'envelope' },
        { key: 'thePhoneOfTeam', label: '联系电话', icon: 'phone' },
        { key: 'theWechatOfTeam', label: '联系微信', icon: 'comments' },
        { key: 'location', label: '位置', icon: 'map-marker' }
    ] as const;
    readonly profileSections = [
        { title: '团队信息', fields: [{ key: 'teamName', label: '名称' }, { key: 'teamDescription', label: '描述' }] },
        { title: '联系方式', fields: this.contacts },
        { title: '团队标志', fields: [{ key: 'teamAvatar', label: 'Logo' }] }
    ] as const;
    readonly applicationFields = [
        { key: 'RepresentativeWorksOfTeam', label: '代表作' },
        { key: 'theHistoryOfTheTeam', label: '团队历史' },
        { key: 'SocialMediaOfTheTeam', label: '团队的媒体' }
    ] as const;
    readonly quillConfig = {
        toolbar: [
            ['bold', 'italic', 'underline', 'strike'], ['blockquote', 'code-block'],
            [{ header: 1 }, { header: 2 }], [{ list: 'ordered' }, { list: 'bullet' }],
            [{ size: ['small', false, 'large', 'huge'] }], [{ header: [1, 2, 3, 4, 5, 6, false] }],
            [{ color: [] }, { background: [] }], [{ font: [] }], ['clean']
        ]
    };

    constructor(private route: ActivatedRoute, private messages: MessageService, private title: Title) {}

    get canManageNeeds() { return canManageRequirements(this.data?.permission); }
    get canViewTalent() { return this.canManageNeeds || ['剧务', '副导演'].includes(this.data?.permission); }
    get approved() { return this.status === '通过' || this.status === '已通过'; }

    ngOnInit() {
        this.routeChanges = this.route.queryParamMap.subscribe(params => {
            const id = params.get('teamid');
            if (!id || !/^[1-9]\d*$/.test(id)) {
                window.location.href = '/teams/list';
            } else if (id !== this.teamId) {
                void this.openTeam(id);
            }
        });
    }

    ngOnDestroy() {
        this.routeChanges?.unsubscribe();
        this.lifetime.abort();
    }

    async openTeam(id: string) {
        this.lifetime.abort();
        this.lifetime = new AbortController();
        this.teamId = id;
        this.data = undefined;
        this.leaving = undefined;
        this.visible = undefined;
        this.busy = {};
        this.invitations = [];
        this.status = '';
        this.clearTeamApplication();
        const result = await this.request<{ teamInfo: TeamInfo }>('open', '获取剧组信息', '/api/team/teamInfo?teamId=' + id);
        if (!result) return;
        this.data = result.teamInfo;
        this.setIntroduction(Base64.decodeBase64(this.data.teamIntroduce || ''));
        this.title.setTitle('剧组管理 - ' + this.data.teamName);
        this.onTabChange(this.canManageNeeds ? 1 : 5);
    }

    // Each team has its own request state. A late response from a previous
    // team cannot unlock controls or overwrite data for the current team.
    private async request<T extends object = object>(
        key: Action, action: string, path: string, options?: Parameters<typeof apiRequest>[1]
    ) {
        const { busy, lifetime: { signal } } = this;
        if (busy[key] || signal.aborted) return undefined;
        busy[key] = true;
        try {
            const result = await apiRequest(path, { ...options, signal });
            // Some endpoints return fields beside "data" (teamInfo, invitations).
            if (!signal.aborted) return result as typeof result & T;
        } catch (error) {
            if (!signal.aborted) this.messages.add({ severity: 'error', summary: action + '失败', detail: error.message });
        } finally {
            busy[key] = false;
        }
        return undefined;
    }

    private success(summary: string, detail: string) {
        this.messages.add({ severity: 'success', summary, detail });
    }

    onTabChange(value: string | number | undefined) {
        if (value == null) return;
        this.selectedTab = Number(value);
        switch (this.selectedTab) {
            case 3: void this.loadInvitations(); break;
            case 5: void this.loadVisibility(); break;
            case 6: void this.loadTeamApplication(); break;
            case 7: window.location.href = '/details/teamDetails?teamid=' + this.teamId; break;
        }
    }

    private async loadInvitations() {
        const result = await this.request<{ invitations: invitation[] }>('invitations', '获取邀请信息', '/api/team/invitation/list?teamId=' + this.teamId);
        if (result) this.invitations = result.invitations;
    }

    async cancelInvitation(id: string) {
        if (this.busy.invitations) return;
        const { signal } = this.lifetime;
        const query = new URLSearchParams({ teamId: this.teamId, InvitationHashId: id });
        const result = await this.request('invitations', '取消邀请', '/api/team/invitation/cancel?' + query, { method: 'POST' });
        if (signal.aborted) return;
        if (result) this.success('取消成功', '邀请已经取消');
        await this.loadInvitations();
    }

    setIntroduction(value: string) {
        this.teamIntro = value;
        this.preview = marked(value, { async: false });
    }

    async saveIntroduce() {
        const { teamName, teamDescription, teamAvatar, theEmailOfTeam, thePhoneOfTeam, theWechatOfTeam, location } = this.data;
        const result = await this.request('info', '保存', '/api/team/saveTeamInfo?teamId=' + this.teamId, {
            body: { teamName, teamDescription, teamAvatar, theEmailOfTeam, thePhoneOfTeam, theWechatOfTeam,
                location, teamIntroduce: Base64.encodeBase64(this.teamIntro) }
        });
        if (result) {
            this.title.setTitle('剧组管理 - ' + teamName);
            this.success('保存成功', '您的剧组信息已经更新');
        }
    }

    async leaveTeam() {
        if (!this.leaving) return;
        const dissolve = this.leaving === 'delete';
        const path = dissolve ? '/api/teams/delete' : '/api/team/members/exit';
        const result = await this.request('leaving', dissolve ? '解散' : '退出', path, { body: { teamId: this.teamId } });
        if (result) window.location.href = '/teams/list';
    }

    private async loadVisibility() {
        const result = await this.request<{ data: number }>('visibility', '获取成员信息', '/api/team/teamMember/getShowYouInThisTeam?teamId=' + this.teamId);
        if (result) this.visible = result.data === 1;
    }

    async onVisibilityChange(show: boolean) {
        if (this.busy.visibility) return;
        const { signal } = this.lifetime;
        const result = await this.request('visibility', '修改', '/api/team/teamMember/setshowYouInThisTeam', {
            body: { teamId: this.teamId, show }
        });
        if (result) this.success('修改成功', '您在团队中的身份已设为' + (show ? '对外可见' : '不对外公开'));
        else if (!signal.aborted) this.visible = !show;
    }

    private async loadTeamApplication() {
        if (this.busy.application) return;
        this.status = '';
        const result = await this.request<{ data: Application & { ApplicationStatus: string; rejectedReason: string } }>(
            'application', '获取申请状态', '/api/team/application/get?teamId=' + this.teamId);
        if (result) {
            this.status = result.data.ApplicationStatus;
            this.rejectedReason = result.data.rejectedReason;
            for (const { key } of this.applicationFields) this.application[key] = result.data[key] ?? '';
        }
    }

    async writeTeamApplication(submit: boolean) {
        if (this.approved || !this.status) return;
        const action = submit ? '提交' : '保存';
        const path = '/api/team/application/' + (submit ? 'update' : 'save') + '?teamId=' + this.teamId;
        const body = Object.fromEntries(this.applicationFields.map(({ key }) => [key, this.application[key] ?? '']));
        const result = await this.request<{ ApplicationStatus: string }>('application', action, path, { body });
        if (result) {
            this.status = result.ApplicationStatus;
            this.rejectedReason = '';
            this.success(action + '成功', result.message);
        }
    }

    clearTeamApplication() {
        this.application = { RepresentativeWorksOfTeam: '', theHistoryOfTheTeam: '', SocialMediaOfTheTeam: '' };
    }
}
