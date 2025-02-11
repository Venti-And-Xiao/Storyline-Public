import { Component, OnInit } from '@angular/core';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { NgForOf, NgIf } from '@angular/common';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Menu } from 'primeng/menu';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-givePermission',
    standalone: true,
    imports: [
        Button,
        ButtonDirective,
        IconField,
        InputIcon,
        InputText,
        NgIf,
        TableModule,
        Tag,
        Menu,
        RouterLink,
        FormsModule,
        Dialog,
        NgForOf,
        ToastModule
    ],
    template: `
        <p-toast />
        <p-dialog header="提示" [(visible)]="displayGivePermissionDialog" [style]="{ width: '450px' }"
                  [modal]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="permission" class="p-d-block text-lg">请选择权限</label>
                    <select pInputText class="w-3/5" [(ngModel)]="selectedOption"
                            (change)="showPermissionDescription()">
                        <option *ngFor="let role of selectOptions"
                                [value]="role.PermissionName">{{ role.PermissionName }}
                        </option>
                    </select>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="permission" class="p-d-block text-lg">权限描述</label>
                    <textarea pInputTextarea class="w-3/5" [(ngModel)]="selectedDescription" readonly></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="permission" class="p-d-block text-lg">给予权限的原因</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="reason">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="permission" class="p-d-block text-lg">到期时间</label>
                    <input pInputText type="date" class="w-3/5" [(ngModel)]="expireTime">
                </div>
            </div>
            <ng-template #footer>
                <p-button label="No" icon="pi pi-times" (click)="displayGivePermissionDialog = false" text
                          severity="secondary" />
                <p-button label="Yes" icon="pi pi-check" (click)="submitPermission()" text
                          severity="primary"
                          outlined />
            </ng-template>
        </p-dialog>
        <div class="card flex flex-col gap-4 p-4">
            <div class="flex items-center gap-4">
                <input pInputText type="text" placeholder="搜索用户" class="p-inputtext p-component p-filled w-fit"
                       [(ngModel)]="searchUser1" style="width: 25rem;" id="searchUser1"
                       (input)="onGlobalFilterUser($event)">
                <p-button label="Search" icon="pi pi-search" (click)="GoSearch()"></p-button>
            </div>
            <p-table [value]="members" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true" #dt>
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-template pTemplate="body" let-user>
                    <tr>
                        <td>{{ user.uid }}</td>
                        <td>{{ user.username }}</td>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ user.avatar }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span><a href="/details/UsrDetail?userId={{ user.uid }}">{{ user.name }}</a></span>
                            </div>
                        </td>
                        <td>
                            <p-button label="设置权限" icon="pi pi-eye"
                                      class="p-button-rounded p-button-success"
                                      (click)="openGivenDialog(user)"></p-button>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `,
    providers: [MessageService]
})
export class GivePermission implements OnInit {
    members = [];
    originalMembers = [];
    selectedUser: any;
    searchUser1: string = '';
    selectedOption: string = '';
    displayGivePermissionDialog: boolean = false;
    mp = new Map();
    columns = [
        { header: 'UID' },
        { header: '用户名' },
        { header: '艺名' },
        { header: '操作' }
    ];
    selectOptions = [
        { PermissionName: 'option1', Description: 'option1' },
        { PermissionName: 'option2', Description: 'option2' },
        { PermissionName: 'option3', Description: 'option3' }
    ];
    selectedDescription: string = '';
    reason: any;
    expireTime: any;

    constructor(private service: MessageService) {
    }

    showInfoViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'info', summary: summary, detail: detail });
    }

    showWarnViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'warn', summary: summary, detail: detail });
    }

    showErrorViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'error', summary: summary, detail: detail });
    }

    showSuccessViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'success', summary: summary, detail: detail });
    }

    ngOnInit() {
        fetch('http://127.0.0.1:5000/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                if (data.hasPermissionManagePermission === false && data.isWebmaster === false) {
                    window.location.href = '/dashboard';
                }
            }
        }).catch(error => {
            this.showErrorViaToast('获取用户信息失败', '网络错误');
        });
        fetch('http://127.0.0.1:5000/api/user/list', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.members = data.result;
                this.originalMembers = data.result;
            }
        });
        fetch('http://127.0.0.1:5000/api/user/permissionList', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.selectOptions = data.result;
                for (let i = 0; i < this.selectOptions.length; i++) {
                    this.mp.set(this.selectOptions[i].PermissionName, this.selectOptions[i].Description);
                }
            } else {
                this.showErrorViaToast('获取权限列表失败', '网络错误');
            }
        }).catch(error => {
            this.showErrorViaToast('获取权限列表失败', '网络错误');
        });
    }

    onGlobalFilterUser($event: Event) {
        this.members = this.originalMembers.filter((member: any) => {
            return member.name.includes(($event.target as HTMLInputElement).value) || member.username.includes(($event.target as HTMLInputElement).value);
        });
    }

    submitPermission() {
        if (this.reason === '' || this.reason === null || this.reason === undefined) {
            this.showWarnViaToast('授权失败', '请填写授权原因');
            return;
        }
        if (this.expireTime === '' || this.expireTime === null || this.expireTime === undefined) {
            this.showWarnViaToast('授权失败', '请选择到期时间');
            return;
        }
        let now = new Date();
        let giveTime = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate() + ' ' + now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds();
        fetch('http://127.0.0.1:5000/api/user/givePermission', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                uid: this.selectedUser.uid,
                permission: this.selectedOption,
                reason: this.reason,
                giveTime: giveTime,
                expireTime: this.expireTime
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('授权成功', '授权成功');
                this.displayGivePermissionDialog = false;
            } else {
                this.showErrorViaToast('授权失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('授权失败', '网络错误');
        });
    }

    showPermissionDescription() {
        this.selectedDescription = this.mp.get(this.selectedOption);
    }

    openGivenDialog(user: any) {
        this.selectedUser = user;
        this.displayGivePermissionDialog = true;
        this.showPermissionDescription();
    }

    GoSearch() {
        this.members = this.originalMembers.filter((member: any) => {
            return member.name.includes(this.searchUser1) || member.username.includes(this.searchUser1);
        });
    }
}
