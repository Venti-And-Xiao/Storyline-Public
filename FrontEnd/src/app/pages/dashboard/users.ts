import { Component, input, OnInit, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ApiService } from '../../layout/service/api.service';

export interface UserRow {
    uid: number;
    username: string;
    name: string | null;
    avatar: string;
}

@Component({
    selector: 'app-users',
    imports: [Button, InputText, RouterLink, TableModule],
    template: `
        <div class="card flex flex-col gap-4 p-4">
            <input #search pInputText type="search" placeholder="搜索用户名或艺名" aria-label="搜索用户"
                   (input)="table.filterGlobal(search.value, 'contains')" />
            <p-table #table [value]="members" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [globalFilterFields]="['username', 'name']" [loading]="loading" [scrollable]="true">
                <ng-template #header>
                    <tr><th>UID</th><th>用户名</th><th>艺名</th>@if (manage()) { <th>操作</th> }</tr>
                </ng-template>
                <ng-template #body let-user>
                    <tr>
                        <td>{{ user.uid }}</td>
                        <td>{{ user.username }}</td>
                        <td>
                            <div class="flex items-center gap-2">
                                <img [src]="user.avatar" alt="" class="w-8 h-8 rounded-full" />
                                <a routerLink="/details/UsrDetail" [queryParams]="{ userId: user.uid }">
                                    {{ user.name || user.username }}
                                </a>
                            </div>
                        </td>
                        @if (manage()) {
                            <td>
                                <p-button label="设置权限" icon="pi pi-user-edit" [disabled]="user.uid === currentUid"
                                          (onClick)="selected.emit(user)" />
                            </td>
                        }
                    </tr>
                </ng-template>
                <ng-template #emptymessage>
                    <tr><td [attr.colspan]="manage() ? 4 : 3">{{ error || '没有匹配的用户' }}</td></tr>
                </ng-template>
            </p-table>
        </div>
    `
})
export class usersPage implements OnInit {
    readonly manage = input(false);
    readonly selected = output<UserRow>();
    members: UserRow[] = [];
    currentUid?: number;
    loading = true;
    error = '';

    constructor(private router: Router) {}

    async ngOnInit() {
        const headers = { Cookies: document.cookie };
        const api = ApiService.getApiUrl() + '/api/user/';
        try {
            const account = await (await fetch(api + 'getUserInfo', { headers })).json();
            if (account.status !== 'success' || (!account.isWebmaster && (this.manage() || !account.hasPermissionManagePermission))) {
                await this.router.navigateByUrl('/dashboard');
                return;
            }
            this.currentUid = account.uid;
            const data = await (await fetch(api + 'list', { headers })).json();
            if (data.status === 'success') {
                this.members = data.result;
            } else {
                this.error = data.message || '获取用户列表失败';
            }
        } catch {
            this.error = '获取用户列表失败，请稍后重试';
        } finally {
            this.loading = false;
        }
    }
}
