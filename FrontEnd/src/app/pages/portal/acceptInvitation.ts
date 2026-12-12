import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-accept-invitation',
    standalone: true,
    imports: [Button, RouterLink],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">剧组邀请</div>
            <p aria-live="polite">{{ message }}</p>
            @if (pending) {
                <div class="flex gap-3 mb-4">
                    <p-button label="接受邀请" [disabled]="busy" (onClick)="reply(true)" />
                    <p-button label="拒绝邀请" [disabled]="busy" severity="secondary" (onClick)="reply(false)" />
                </div>
            }
            <a routerLink="/dashboard/messageindex">返回消息列表</a>
        </div>
    `
})
export class AcceptInvitation implements OnInit {
    message = '正在加载邀请…';
    pending = false;
    busy = false;
    private invitationId: string;

    constructor(private route: ActivatedRoute) {}

    async ngOnInit() {
        this.invitationId = this.route.snapshot.queryParamMap.get('InvitationHashId');
        if (!this.invitationId) {
            this.message = '邀请链接不完整。';
            return;
        }
        try {
            const data = await this.request('detail');
            this.pending = data.status === 'success';
            this.message = this.pending
                ? `「${data.teamName}」邀请您担任${data.permissionName}，请在 ${data.expireTime} 前回复。`
                : data.message;
        } catch {
            this.message = '加载邀请失败，请刷新页面重试。';
        }
    }

    async reply(accept: boolean) {
        if (!this.pending || this.busy) return;
        this.busy = true;
        try {
            const data = await this.request(accept ? 'acception' : 'rejection');
            this.pending = false;
            this.message = data.status === 'success'
                ? (accept ? '您已成功加入剧组。' : '您已拒绝邀请。')
                : data.message;
        } catch {
            this.message = '无法确认处理结果，请刷新页面查看邀请状态。';
        } finally {
            this.busy = false;
        }
    }

    private async request(action: 'detail' | 'acception' | 'rejection') {
        const url = ApiService.getApiUrl() + '/api/team/invitation/' + action
            + '?InvitationHashId=' + encodeURIComponent(this.invitationId);
        const response = await fetch(url, {
            method: action === 'detail' ? 'GET' : 'POST',
            headers: { 'Cookies': document.cookie }
        });
        if (!response.ok) throw new Error('Could not load invitation');
        return response.json();
    }
}
