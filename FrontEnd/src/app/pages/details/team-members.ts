import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Menu } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { apiRequest } from '../service/api-request';
import { User } from '../service/user.service';
import type { TeamAccess } from './teamInfoDetail';

interface Member {
    uid: number | string;
    username: string;
    name: string;
    permission: string;
    phone?: string;
    Wechat?: string;
    showYouInThisTeam?: boolean;
    isVerified: boolean;
}

interface Role {
    label: string;
    value: string;
    description: string;
}

@Component({
    selector: 'app-team-members',
    standalone: true,
    imports: [FormsModule, RouterLink, Button, Checkbox, Dialog, InputText, Menu, TableModule],
    templateUrl: './team-members.html'
})
export class TeamMembers implements OnInit, OnDestroy {
    @Input({ required: true }) team!: TeamAccess;
    @Output() countChanged = new EventEmitter<number>();
    members: Member[] = [];
    roles: Role[] = [];
    menuItems: MenuItem[] = [];
    selected?: Member;
    user?: User;
    inviting = false;
    confirming = false;
    username = '';
    role = '人事管理员';
    loading = false;
    pending = false;
    private session = new AbortController();
    private profile?: AbortController;

    constructor(private messages: MessageService) {}

    ngOnInit() {
        void this.loadMembers();
        if (this.team.isAdminInTeam) void this.loadRoles();
    }

    ngOnDestroy() {
        this.session.abort();
        this.profile?.abort();
    }

    get roleDescription() {
        return this.roles.find(role => role.value === this.role)?.description ?? '';
    }

    isSelf(member: Member) {
        return String(member.uid) === String(this.team.uid);
    }

    get canChangeRole() {
        return this.team.isAdminInTeam && this.selected && !this.isSelf(this.selected)
            && ['制片人', '导演', '出品人', '电影制片人', '剧组管理员'].includes(this.team.permission);
    }

    private report(error: unknown) {
        if (!this.session.signal.aborted) this.messages.add({
            severity: 'error', summary: '操作失败', detail: error instanceof Error ? error.message : '请稍后重试'
        });
    }

    async loadMembers() {
        this.loading = true;
        const { signal } = this.session;
        try {
            const { data } = await apiRequest<Member[]>('/api/team/members?teamId=' + this.team.teamId, { signal });
            if (signal.aborted) return;
            this.members = data.map(member => ({
                ...member,
                isVerified: !!member.isVerified,
                showYouInThisTeam: !!member.showYouInThisTeam
            }));
            this.countChanged.emit(this.members.length);
        } catch (error) {
            this.report(error);
        } finally {
            this.loading = false;
        }
    }

    private async loadRoles() {
        try {
            const { data } = await apiRequest<Role[]>('/api/team/getPermission', { signal: this.session.signal });
            this.roles = data;
            if (!this.roles.some(role => role.value === this.role)) this.role = data[0]?.value ?? '';
        } catch (error) {
            this.report(error);
        }
    }

    showMenu(menu: Menu, event: MouseEvent, member: Member) {
        if (!this.team.isAdminInTeam || this.pending) return;
        this.profile?.abort();
        this.selected = member;
        this.menuItems = [
            { label: '查看详细信息', icon: 'pi pi-id-card', command: () => void this.loadProfile(member) }
        ];
        if (!this.isSelf(member)) {
            this.menuItems.push({ label: '删除用户', icon: 'pi pi-user-minus', command: () => this.confirming = true });
        }
        menu.toggle(event);
    }

    private async loadProfile(member: Member) {
        this.profile?.abort();
        const { signal } = this.profile = new AbortController();
        try {
            const query = new URLSearchParams({ uid: String(member.uid), teamId: this.team.teamId });
            // getUserInfo returns profile fields on the response itself.
            const result = await apiRequest('/api/user/getUserInfo?' + query, { signal });
            if (!signal.aborted) this.user = result as typeof result & User;
        } catch (error) {
            if (!signal.aborted) this.report(error);
        }
    }

    private async submit(path: string, fields: object, success: string) {
        if (this.pending) return false;
        this.pending = true;
        const { signal } = this.session;
        try {
            await apiRequest('/api/team/' + path, { body: { teamId: this.team.teamId, ...fields }, signal });
            if (signal.aborted) return false;
            this.messages.add({ severity: 'success', summary: success });
            return true;
        } catch (error) {
            this.report(error);
            return false;
        } finally {
            this.pending = false;
        }
    }

    async invite() {
        if (!this.team.isAdminInTeam) return;
        const receiverId = this.username.trim();
        if (!receiverId || !this.role) {
            this.messages.add({ severity: 'warn', summary: '请填写用户名并选择职务' });
            return;
        }
        if (await this.submit('invitation/add', { receiverId, permissionName: this.role }, '邀请函发送成功')) {
            this.inviting = false;
            this.username = '';
        }
    }

    async changeRole() {
        if (!this.canChangeRole || !this.user?.role) return;
        if (await this.submit('members/modify', { uid: this.selected.uid, role: this.user.role }, '修改职务成功')) {
            this.user = undefined;
            await this.loadMembers();
        }
    }

    async remove() {
        if (!this.team.isAdminInTeam || !this.selected || this.isSelf(this.selected)) return;
        if (await this.submit('members/delete', { uid: this.selected.uid }, '删除用户成功')) {
            this.confirming = false;
            await this.loadMembers();
        }
    }

    async setVisibility(member: Member, show: boolean) {
        if (this.pending || !this.team.isInTeam || !this.isSelf(member)) return;
        const previous = member.showYouInThisTeam;
        member.showYouInThisTeam = show;
        if (!await this.submit('teamMember/setshowYouInThisTeam', { show }, '已更新对外可见性')) {
            member.showYouInThisTeam = previous;
        }
    }
}
