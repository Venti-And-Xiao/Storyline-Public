import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-storyline-list-trash',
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
        ToastModule,
        NgIf
    ],
    template: `
        <p-toast />
        <div class="card">
            <div class="font-semibold text-xl mb-4">删除的故事线</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="TheOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" style="width: 18rem"
                           placeholder="请输入所有者名称/故事线名称" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="Storylines" [layout]="layout" [rows]="9" [paginator]="true">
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
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      (click)="viewStoryboard1(item)"></p-button>
                                            <p-button icon="pi pi-refresh" severity="warn" styleClass="h-full"
                                                      (click)="restoreStoryboard(item)"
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
export class StorylineListTrash implements OnInit {

    TheOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption = 'all';
    Storylines = [];
    originalStorylines = [];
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
        fetch(ApiService.getApiUrl() + '/api/storyline/list/trash?type=personal', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllStoryboard() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list/trash?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showTeamStoryboard() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list/trash?type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Storylines = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        fetch(ApiService.getApiUrl() + '/api/storyline/list/trash?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.Storylines = data.data;
            this.originalStorylines = [...this.Storylines];
        }).catch((error) => {
            console.error('Error:', error);
        });
        this.titleService.setTitle('故事线废纸篓 | Storyline');
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.Storylines = this.originalStorylines;
        } else {
            this.Storylines = this.originalStorylines.filter((item: any) => item.name.includes(keyword) || item.owner.includes(keyword));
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
        this.originalStorylines = [...this.Storylines];
    }

    restoreStoryboard(item) {
        if (item.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyline/user/restore', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StorylineId: item.id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功恢复故事线');
                    this.showAllStoryboard();
                } else {
                    this.showErrorViaToast('失败', data.message);
                }
            }).catch((error) => {
                console.error('Error:', error);
            });
        } else if (item.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyline/team/restore', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StorylineId: item.id })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '成功恢复故事线');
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
        /**
         * [routerLink]="['/functions/ViewStoryline']"
         * [queryParams]="{storylineId: item.id, type: item.type, reference: '/dashboard/StorylineListTrash'}"
         */
        window.location.href = '/functions/ViewStoryline?storylineId=' + item.id + '&type=' + item.type + '&reference=/dashboard/StorylineListTrash';
    }
}
