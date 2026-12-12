import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { marked } from 'marked';
import { MessageService } from 'primeng/api';
import { Badge } from 'primeng/badge';
import { Button } from 'primeng/button';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { ToastModule } from 'primeng/toast';
import { distinctUntilChanged, map, Subscription } from 'rxjs';
import { Base64 } from '../../../base64';
import { apiRequest } from '../service/api-request';
import { DocumentKind, documentKinds } from '../service/documents';
import { TeamRequirements } from '../team/team-requirements';
import { DocumentList } from '../documents/document-list';
import { TeamMembers } from './team-members';

export interface TeamAccess {
    teamId: string;
    uid: number | string;
    isInTeam: boolean;
    isAdminInTeam?: boolean;
    permission?: string;
}

type TeamOverview = TeamAccess & {
    teamAvatar?: string;
    teamName: string;
    teamDescription?: string;
    teamIntroduce?: string;
    location?: string;
    theEmailOfTeam?: string;
    thePhoneOfTeam?: string;
    theWechatOfTeam?: string;
    memberCount: number;
} & Partial<Record<`${DocumentKind}Count${'All' | 'Doing' | 'Done' | 'Trash'}`, number>>;

const stages = [
    { key: 'Doing', label: '正在创作的' },
    { key: 'Done', label: '已完成的' },
    { key: 'Trash', label: '废弃的' }
] as const;

function progressFor(team: TeamOverview) {
    return (['storyline', 'storyboard', 'script'] as const).map(kind => {
        const total = team[`${kind}CountAll`] ?? 0;
        return {
            label: documentKinds[kind].label,
            stages: stages.map(({ key, label }) => ({
                label,
                percentage: total ? ((team[`${kind}Count${key}`] ?? 0) * 100 / total).toFixed(1) : '0'
            }))
        };
    });
}

@Component({
    selector: 'app-team-info-detail',
    standalone: true,
    imports: [Tabs, TabList, Tab, Badge, ToastModule, Button, DocumentList, TeamMembers, TeamRequirements],
    templateUrl: './teamInfoDetail.html',
    providers: [MessageService]
})
export class teamInfoDetail implements OnInit, OnDestroy {
    readonly tabs = [
        { label: '概览', icon: 'pi-th-large' }, { label: '成员', icon: 'pi-users' },
        { label: '故事线', icon: 'pi-sitemap' }, { label: '剧本', icon: 'pi-file' },
        { label: '分镜表', icon: 'pi-video' }, { label: '人才需求', icon: 'pi-briefcase' },
        { label: '物品需求', icon: 'pi-box' }, { label: '设置', icon: 'pi-cog' }
    ];
    readonly documentTabs: Partial<Record<number, DocumentKind>> = { 2: 'storyline', 3: 'script', 4: 'storyboard' };
    selectedTab = 0;
    team?: TeamOverview;
    intro = '';
    progress: ReturnType<typeof progressFor> = [];
    loading = false;
    error = '';
    private teamId = '';
    private changes?: Subscription;
    private request?: AbortController;

    constructor(private route: ActivatedRoute, private router: Router) {}

    ngOnInit() {
        this.changes = this.route.queryParams.pipe(map(params => params['teamid']), distinctUntilChanged()).subscribe(id => {
            this.team = undefined;
            this.teamId = id ?? '';
            void this.selectTab(0);
        });
    }

    ngOnDestroy() {
        this.changes?.unsubscribe();
        this.request?.abort();
    }

    async selectTab(value: number | string | undefined) {
        const tab = Number(value);
        if (tab === 7) {
            await this.router.navigate(['/teams/teamManagement'], { queryParams: { teamid: this.teamId } });
            return;
        }
        this.request?.abort();
        this.selectedTab = tab;
        this.error = '';
        this.loading = false;
        if (!/^[1-9]\d*$/.test(this.teamId)) {
            this.error = '团队编号无效';
            return;
        }
        if (tab !== 0) return;
        const { signal } = this.request = new AbortController();
        this.loading = true;
        try {
            const { data } = await apiRequest<TeamOverview>('/api/team/overview?teamId=' + this.teamId, { signal });
            if (signal.aborted) return;
            this.team = { ...data, teamId: this.teamId };
            this.progress = progressFor(this.team);
            this.intro = marked.parse(Base64.decodeBase64(data.teamIntroduce || ''), { async: false });
        } catch (error) {
            if (!signal.aborted) this.error = error instanceof Error ? error.message : '加载失败，请重试';
        } finally {
            if (!signal.aborted) this.loading = false;
        }
    }
}
