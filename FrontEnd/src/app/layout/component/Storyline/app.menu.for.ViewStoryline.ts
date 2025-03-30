import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { AppMenuitemViewStoryline } from './app.menuitem.for.ViewStoryline';
import { ToastModule } from 'primeng/toast';
import { FormsModule } from '@angular/forms';
import { MessageServiceForComponent } from '../../../pages/service/sendMessage';
import { ApiService } from '../../service/api.service';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemViewStoryline, RouterModule, ToastModule, FormsModule],
    template: `
        <p-toast />

        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul> `,
    providers: [MessageService]
})
export class AppMenuForViewStoryline implements OnInit {
    model: MenuItem[] = [];

    storylineId: string | null = null;
    StorylineType: any;

    finishedOptions = ['是', '否'];
    publicOptions = [{ isStorylinePublic: '是' }, { isStorylinePublic: '否' }];
    reference: any;
    TheStoryline: any;

    constructor(private route: ActivatedRoute, private service: MessageService, private MessageService: MessageServiceForComponent) {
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
        this.storylineId = this.route.snapshot.queryParams['storylineId'];
        this.StorylineType = this.route.snapshot.queryParams['type'];
        this.reference = this.route.snapshot.queryParams['reference'];

        fetch(ApiService.getApiUrl() + '/api/storyline/load?StorylineId=' + this.storylineId + '&StorylineType=' + this.StorylineType, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.TheStoryline = data;
                if (this.TheStoryline.isInTrash === 0) {
                    if (this.TheStoryline.isAdminInTeam === true || this.TheStoryline.isOwner === true || this.TheStoryline.PermissionName === '编剧') {
                        this.model = [
                            {
                                label: '特别操作',
                                items: [
                                    {
                                        label: '返回到用户面板',
                                        icon: 'pi pi-fw pi-home',
                                        routerLink: ['/dashboard']
                                    },
                                    {
                                        label: '返回到故事线列表（个人中心）',
                                        icon: 'pi pi-fw pi-list',
                                        command: () => this.sendInfoMessage('back to storyline list')
                                    },
                                    {
                                        label: '编辑故事线',
                                        icon: 'pi pi-fw pi-pencil',
                                        routerLink: ['/functions/editStoryline'],
                                        queryParams: {
                                            storylineId: this.storylineId,
                                            type: this.StorylineType,
                                            reference: this.reference
                                        }
                                    }
                                ]
                            },
                            {
                                label: '故事线',
                                items: [
                                    {
                                        label: '故事线信息',
                                        icon: 'pi pi-fw pi-align-right',
                                        command: () => this.sendInfoMessage('open storyline info dialog')
                                    },
                                    {
                                        label: '导出故事线',
                                        icon: 'pi pi-fw pi-download',
                                        command: (event) => this.sendInfoMessage('Export Storyline')
                                    },
                                    {
                                        label: '删除故事线',
                                        icon: 'pi pi-fw pi-trash',
                                        command: () => this.sendInfoMessage('delete storyline')
                                    }
                                ]
                            }
                        ];
                    } else {
                        this.model = [
                            {
                                label: '特别操作',
                                items: [
                                    {
                                        label: '返回到用户面板',
                                        icon: 'pi pi-fw pi-home',
                                        routerLink: ['/dashboard']
                                    },
                                    {
                                        label: '返回到故事线列表（个人中心）',
                                        icon: 'pi pi-fw pi-list',
                                        command: () => this.sendInfoMessage('back to storyline list')
                                    }
                                ]
                            },
                            {
                                label: '故事线',
                                items: [
                                    {
                                        label: '故事线信息',
                                        icon: 'pi pi-fw pi-align-right',
                                        command: () => this.sendInfoMessage('open storyline info dialog')
                                    }
                                ]
                            }
                        ];
                    }
                } else {
                    this.model = [
                        {
                            label: '特别操作',
                            items: [
                                {
                                    label: '返回到用户面板',
                                    icon: 'pi pi-fw pi-home',
                                    routerLink: ['/dashboard']
                                },
                                {
                                    label: '返回到故事线列表（个人中心）',
                                    icon: 'pi pi-fw pi-list',
                                    command: () => this.sendInfoMessage('back to storyline list')
                                }
                            ]
                        },
                        {
                            label: '故事线',
                            items: [
                                {
                                    label: '故事线信息',
                                    icon: 'pi pi-fw pi-align-right',
                                    command: () => this.sendInfoMessage('open storyline info dialog')
                                }
                            ]
                        }
                    ];
                }
            }
        });
    }

    sendInfoMessage(content: string) {
        this.MessageService.sendMessage(content);
    }
}
