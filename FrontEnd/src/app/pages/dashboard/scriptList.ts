import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Dialog } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-script-list',
    standalone: true,
    imports: [
        Button,
        SelectButton,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        IconField,
        InputIcon,
        InputText,
        Dialog,
        ToastModule,
        NgIf
    ],
    template: `
        <p-toast />
        <p-dialog header="创建剧本" [(visible)]="displayScriptsDialog" [style]="{ width: '450px' }"
                  [modal]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="ScriptsName" class="p-d-block text-lg">剧本名称（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="ScriptsName">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="ScriptsDescription" class="p-d-block text-lg">剧本描述（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="ScriptsDescription">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="Cover" class="p-d-block text-lg">封面</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="Cover">
                </div>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times" (click)="displayScriptsDialog = false" text
                          severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="submitCreateScripts()" text
                          severity="primary"
                          outlined />
            </ng-template>
        </p-dialog>
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有剧本</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="TheOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建剧本" icon="pi pi-plus" (click)="displayScriptsDialog = true"></p-button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" style="width: 18rem"
                           placeholder="请输入所有者名称/剧本名称" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="Scripts" [layout]="layout" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.image }}"
                                         [alt]="item.name" />
                                </div>
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.owner }}</span>
                                            <div class="text-lg font-medium mt-2">{{ item.name }}</div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" (click)="editScripts(item.id, item.type)"
                                                      *ngIf="!item.isInTrash && (item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧' || item.PermissionName === '剧务')"></p-button>
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      (click)="viewScripts(item.id, item.type)"></p-button>
                                            <p-button icon="pi pi-trash" severity="warn" styleClass="h-full"
                                                      (click)="deleteScripts(item.id, item.type)"
                                                      *ngIf="item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧'"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <span class="text-lg font-medium">空空如也</span>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class ScriptList implements OnInit {

    TheOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption = 'all';
    Scripts = [];
    displayScriptsDialog: boolean = false;
    originalScripts = [];
    ScriptsName: string = '';
    ScriptsDescription: string | undefined = '';
    Cover: string | undefined = '';
    layout: 'list' | 'grid' = 'list';

    constructor(private service: MessageService, private titleService: Title) {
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

    showPersonalScripts() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=personal', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Scripts = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllScripts() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Scripts = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showTeamScripts() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Scripts = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Scripts = data.data;
            this.originalScripts = [...this.Scripts];
        }).catch((error) => {
            console.error('Error:', error);
        });
        this.titleService.setTitle('剧本列表 | Storyline');
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.Scripts = this.originalScripts;
        } else {
            this.Scripts = this.originalScripts.filter((item: any) => item.name.includes(keyword) || item.owner.includes(keyword));
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
        switch (selectedOption) {
            case 'all':
                this.showAllScripts();
                this.selectedOption = 'all';
                break;
            case 'personal':
                this.showPersonalScripts();
                this.selectedOption = 'personal';
                break;
            case 'team':
                this.showTeamScripts();
                this.selectedOption = 'team';
                break;
        }
        this.originalScripts = [...this.Scripts];
    }

    submitCreateScripts() {
        if (this.ScriptsName === '') {
            this.showWarnViaToast('创建失败', '剧本名称不能为空');
            return;
        }
        if (this.ScriptsDescription === '') {
            this.ScriptsDescription = undefined;
        }
        if (this.Cover === '') {
            this.Cover = undefined;
        }
        fetch(ApiService.getApiUrl() + '/api/scripts/user/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                ScriptName: this.ScriptsName,
                ScriptDescription: this.ScriptsDescription,
                Cover: this.Cover
            })
        }).then(response => response.json()).then(data => {
            this.displayScriptsDialog = false;
            if (data.status === 'success') {
                this.showSuccessViaToast('完成创建', '剧本创建成功');
                this.showAllScripts();
            } else {
                this.showErrorViaToast('创建失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('创建失败', '网络错误');
        });
    }

    deleteScripts(id: any, type: any) {
        if (type == 'personal') {
            fetch(ApiService.getApiUrl() + '/api/scripts/user/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ ScriptId: id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功删除剧本');
                    this.showAllScripts();
                } else {
                    this.showErrorViaToast('失败', data.message);
                }
            }).catch((error) => {
                this.showErrorViaToast('失败', error);
            });
        } else {
            fetch(ApiService.getApiUrl() + '/api/scripts/team/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ ScriptId: id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功删除剧本');
                    this.showAllScripts();
                } else {
                    this.showErrorViaToast('失败', data.message);
                }
            }).catch((error) => {
                this.showErrorViaToast('失败', error);
            });
        }
    }

    editScripts(id, type) {
        // [routerLink]="['/functions/editScript']"
        // [queryParams]="{ScriptId: item.id, type: item.type, reference: '/dashboard/ScriptList'}"
        window.location.href = `/functions/editScript?ScriptId=${id}&type=${type}&reference=/dashboard/ScriptList`;
    }

    viewScripts(id, type) {
        // [routerLink]="['/functions/viewScript']"
        // [queryParams]="{ScriptId: item.id, type: item.type, reference: '/dashboard/ScriptList'}"
        window.location.href = `/functions/viewScript?ScriptId=${id}&type=${type}&reference=/dashboard/ScriptList`;
    }
}
