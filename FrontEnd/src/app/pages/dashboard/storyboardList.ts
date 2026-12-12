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
    selector: 'app-storyboard-list',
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
        <p-dialog header="创建分镜表" [(visible)]="displayStoryboardDialog" [style]="{ width: '450px' }"
                  [modal]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardName" class="p-d-block text-lg">分镜表名称（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="StoryboardName">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">分镜表描述（必填）</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="StoryboardDescription">
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="Cover" class="p-d-block text-lg">封面</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="Cover">
                </div>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times" (click)="displayStoryboardDialog = false" text
                          severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="submitCreateStoryboard()" text
                          severity="primary"
                          outlined />
            </ng-template>
        </p-dialog>

        <div class="card">
            <div class="font-semibold text-xl mb-4">所有分镜表</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="TheOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建分镜表" icon="pi pi-plus" (click)="displayStoryboardDialog = true"></p-button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" style="width: 18rem"
                           placeholder="请输入所有者名称/分镜表名称" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="storyboards" [layout]="layout" [rows]="9" [paginator]="true">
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
                                                      severity="primary" (click)="editStoryboard1(item)"
                                                      *ngIf="!item.isInTrash && (item.isOwner || item.isAdminInTeam || item.PermissionName === '编剧' || item.PermissionName === '剧务')"></p-button>
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      (click)="viewStoryboard1(item)" />
                                            <p-button icon="pi pi-trash" severity="warn" styleClass="h-full"
                                                      (click)="deleteStoryboard(item)"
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
export class StoryboardList implements OnInit {

    TheOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption = 'all';
    storyboards = [];
    displayStoryboardDialog: boolean = false;
    originalStoryboards = [];
    StoryboardName: string = '';
    StoryboardDescription: string | undefined = '';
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

    showPersonalStoryboard() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=personal', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllStoryboard() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showTeamStoryboard() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
            this.originalStoryboards = [...this.storyboards];
        }).catch((error) => {
            console.error('Error:', error);
        });
        this.titleService.setTitle('分镜表列表 | Storyline');
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.storyboards = this.originalStoryboards;
        } else {
            this.storyboards = this.originalStoryboards.filter((item: any) => item.name.includes(keyword) || item.owner.includes(keyword));
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
        switch (selectedOption) {
            case 'all':
                this.showAllStoryboard();
                this.selectedOption = 'all';
                break;
            case 'personal':
                this.showPersonalStoryboard();
                this.selectedOption = 'personal';
                break;
            case 'team':
                this.showTeamStoryboard();
                this.selectedOption = 'team';
                break;
        }
        this.originalStoryboards = [...this.storyboards];
    }

    submitCreateStoryboard() {
        if (this.StoryboardName === '') {
            this.showWarnViaToast('创建失败', '分镜表名称不能为空');
            return;
        }
        if (this.StoryboardDescription === '') {
            this.StoryboardDescription = undefined;
        }
        if (this.Cover === '') {
            this.Cover = undefined;
        }
        fetch(ApiService.getApiUrl() + '/api/storyboard/user/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                StoryboardName: this.StoryboardName,
                StoryboardDescription: this.StoryboardDescription,
                cover: this.Cover
            })
        }).then(response => response.json()).then(data => {
            this.displayStoryboardDialog = false;
            if (data.status === 'success') {
                this.showSuccessViaToast('完成创建', '分镜表创建成功');
                this.showAllStoryboard();
            } else {
                this.showErrorViaToast('创建失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('创建失败', '网络错误');
        });
    }

    deleteStoryboard(item: any) {
        if (item.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StoryboardId: item.id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功删除分镜表');
                    this.showAllStoryboard();
                } else {
                    this.showErrorViaToast('失败', data.message);
                }
            }).catch((error) => {
                console.error('Error:', error);
            });
        } else if (item.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StoryboardId: item.id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功删除分镜表');
                    this.showAllStoryboard();
                } else {
                    this.showErrorViaToast('失败', data.message);
                }
            }).catch((error) => {
                console.error('Error:', error);
            });
        }
    }

    viewStoryboard1(item: any) {
        // [routerLink]="['/functions/ViewStoryboard']"
        // [queryParams]="{id: item.id, type: item.type, reference: '/dashboard/StoryboardList'}"
        window.location.href = '/functions/ViewStoryboard?id=' + item.id + '&type=' + item.type + '&reference=/dashboard/StoryboardList';
    }

    editStoryboard1(item: any) {
        // [routerLink]="['/functions/editStoryboard']"
        // [queryParams]="{id: item.id, type: item.type, reference: '/dashboard/StoryboardList'}"
        window.location.href = '/functions/editStoryboard?id=' + item.id + '&type=' + item.type + '&reference=/dashboard/StoryboardList';
    }
}
