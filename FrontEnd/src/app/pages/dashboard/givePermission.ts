import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../layout/service/api.service';
import { UserRow, usersPage } from './users';

interface Permission {
    PermissionName: string;
    Description: string;
    isRevocation: boolean;
}

@Component({
    selector: 'app-give-permission',
    imports: [Button, Dialog, FormsModule, InputText, ToastModule, usersPage],
    providers: [MessageService],
    template: `
        <p-toast />
        <app-users [manage]="true" (selected)="open($event)" />
        <p-dialog [header]="'设置权限 · ' + (user?.username || '')" [(visible)]="visible" [modal]="true"
                  [closable]="!saving" [closeOnEscape]="!saving" [style]="{ width: 'min(450px, 95vw)' }">
            <div class="flex flex-col gap-3">
                <label for="permission">权限</label>
                <select id="permission" class="p-inputtext" [(ngModel)]="selected" [disabled]="saving">
                    <option [ngValue]="undefined" disabled>请选择权限</option>
                    @for (role of roles; track role.PermissionName) {
                        <option [ngValue]="role">{{ role.PermissionName }}</option>
                    }
                </select>
                <p>{{ selected?.Description }}</p>
                @if (selected && !selected.isRevocation) {
                    <label for="reason">授权原因</label>
                    <input pInputText id="reason" [(ngModel)]="reason" [disabled]="saving" />
                    <label for="expiry">到期日期</label>
                    <input pInputText id="expiry" type="date" [(ngModel)]="expiry" [disabled]="saving" />
                }
            </div>
            <ng-template #footer>
                <p-button label="取消" [text]="true" [disabled]="saving" (onClick)="visible = false" />
                <p-button [label]="selected?.isRevocation ? '确认取消授权' : '确认授权'" [loading]="saving"
                          [disabled]="!selected || (!selected.isRevocation && (!reason.trim() || !expiry))"
                          (onClick)="submit()" />
            </ng-template>
        </p-dialog>
    `
})
export class GivePermission implements OnInit {
    roles: Permission[] = [];
    user?: UserRow;
    selected?: Permission;
    reason = '';
    expiry = '';
    visible = false;
    saving = false;
    private readonly api = ApiService.getApiUrl() + '/api/user/';

    constructor(private messages: MessageService) {}

    async ngOnInit() {
        try {
            const response = await fetch(this.api + 'permissionList', { headers: { Cookies: document.cookie } });
            const data = await response.json();
            if (data.status === 'success') this.roles = data.result;
            else this.messages.add({ severity: 'error', summary: '获取权限列表失败', detail: data.message });
        } catch {
            this.messages.add({ severity: 'error', summary: '获取权限列表失败，请稍后重试' });
        }
    }

    open(user: UserRow) {
        this.user = user;
        this.selected = undefined;
        this.expiry = '';
        this.reason = '';
        this.visible = true;
    }

    async submit() {
        if (this.saving || !this.user || !this.selected) return;
        this.saving = true;
        try {
            const response = await fetch(this.api + 'givePermission', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Cookies: document.cookie },
                body: JSON.stringify({
                    uid: this.user.uid, permission: this.selected.PermissionName,
                    reason: this.reason, expireTime: this.expiry
                })
            });
            const data = await response.json();
            if (data.status === 'success') {
                this.visible = false;
                this.messages.add({ severity: 'success', summary: data.message });
            } else {
                this.messages.add({ severity: 'error', summary: '权限设置失败', detail: data.message });
            }
        } catch {
            this.messages.add({ severity: 'error', summary: '权限设置失败，请稍后重试' });
        } finally {
            this.saving = false;
        }
    }
}
