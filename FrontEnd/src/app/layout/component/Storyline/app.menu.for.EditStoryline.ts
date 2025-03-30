import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { AppMenuitemEditStoryline } from './app.menuitem.for.EditStoryline';
import { FormsModule } from '@angular/forms';
import { MessageServiceForComponent } from '../../../pages/service/sendMessage';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../service/api.service';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemEditStoryline, RouterModule, FormsModule, ToastModule],
    template: `
        <p-toast />

        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `,
    providers: [MessageService]
})


export class AppMenuForEditStoryline implements OnInit {
    model: MenuItem[] = [];
    storylineId: string | null = null;
    showStorylineInfoWindow: boolean = false;
    showDeleteWindow: boolean = false;
    storyline: any;
    reference: any;
    StorylineType: any;

    constructor(private route: ActivatedRoute, private messageService: MessageServiceForComponent, private service: MessageService) {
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

    sendInfoMessage(content: string) {
        this.messageService.sendMessage(content);
    }

    ngOnInit() {
        this.storylineId = this.route.snapshot.queryParams['storylineId'];
        this.storylineId = this.storylineId.toString();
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
                this.storyline = data;
                if (this.storyline.isInTrash === 0) {
                    if (this.storyline.isAdminInTeam === true || this.storyline.isOwner === true || this.storyline.PermissionName === '编剧') {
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
                                        label: '返回到故事线列表',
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
                                        command: (event) => this.sendMessage('Show Storyline Info')
                                    },
                                    {
                                        label: '预览故事线',
                                        icon: 'pi pi-fw pi-eye',
                                        routerLink: ['/functions/ViewStoryline'],
                                        queryParams: {
                                            storylineId: this.storylineId,
                                            type: this.StorylineType,
                                            reference: this.reference
                                        }
                                    },
                                    {
                                        label: '保存故事线',
                                        icon: 'pi pi-fw pi-save',
                                        command: (event) => this.sendMessage('Save Storyline')
                                    },
                                    {
                                        label: '导出故事线',
                                        icon: 'pi pi-fw pi-download',
                                        command: (event) => this.sendMessage('Export Storyline')
                                    },
                                    {
                                        label: '删除故事线',
                                        icon: 'pi pi-fw pi-trash',
                                        command: (event) => this.sendMessage('Delete Storyline')
                                    },
                                    {
                                        label: '帮助',
                                        icon: 'pi pi-fw pi-question-circle',
                                        command: (event) => this.sendMessage('Help')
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
                                        label: '返回到故事线列表',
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
                                        command: (event) => this.sendMessage('Show Storyline Info')
                                    },
                                    {
                                        label: '预览故事线',
                                        icon: 'pi pi-fw pi-eye',
                                        routerLink: ['/functions/ViewStoryline'],
                                        queryParams: {
                                            storylineId: this.storylineId,
                                            type: this.storyline.StorylineType,
                                            reference: this.reference
                                        }
                                    },
                                    {
                                        label: '帮助',
                                        icon: 'pi pi-fw pi-question-circle',
                                        command: (event) => this.sendMessage('Help')
                                    }
                                ]
                            }
                        ];
                    }
                }
            } else {
                window.location.href = this.reference;
            }
        });
    }

    sendMessage(message: string) {
        this.messageService.sendMessage(message);
    }
}
