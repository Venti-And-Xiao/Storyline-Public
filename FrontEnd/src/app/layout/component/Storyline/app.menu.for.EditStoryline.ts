import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { AppMenuitemEditStoryline } from './app.menuitem.for.EditStoryline';
import { FormsModule } from '@angular/forms';
import { MessageServiceForComponent } from '../../../pages/service/sendMessage';
import { Storyline } from '../../../pages/service/Storyline.service';
import { ToastModule } from 'primeng/toast';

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
    storyline: Storyline = {
        StorylineName: '',
        StorylineDescription: '',
        coverUrl: '',
        isStorylineFinished: '',
        isStorylinePublic: '',
        isStorylineInTrashBin: '',
        StorylineType: '',
        StorylineId: ''
    };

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
        this.storyline.StorylineId = this.storylineId.toString();
        this.storyline.StorylineType = this.route.snapshot.queryParams['type'];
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
                    },
                    {
                        label: '返回上一页',
                        icon: 'pi pi-fw pi-arrow-left',
                        command: () => this.goBack()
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
                        queryParams: { storylineId: this.storylineId, type: this.storyline.StorylineType }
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
    }

    sendMessage(message: string) {
        this.messageService.sendMessage(message);
    }

    goBack() {
        window.history.back();
    }
}
