import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitemEditStoryline } from './app.menuitem.for.EditStoryline';
import { Dialog } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextarea } from 'primeng/inputtextarea';
import { Button } from 'primeng/button';
import { MessageServiceForComponent } from '../../../pages/service/sendMessage';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemEditStoryline, RouterModule, Dialog, FormsModule, InputTextarea, Button],
    template: `
        <p-dialog header="故事线信息" [(visible)]="showStorylineWindow" modal="modal" [responsive]="true"
                  [style]="{width: '40%', height: '40%'}">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <textarea pInputTextarea type="text" [(ngModel)]="storylineInfo" placeholder=""
                              style="height: 10rem; width: 35rem;"></textarea>
                </div>
                <div class="flex gap-4">
                    <p-button label="保存" icon="pi pi-check" (click)="showStorylineWindow = false"></p-button>
                </div>
            </div>
        </p-dialog>
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `
})


export class AppMenuForEditStoryline implements OnInit {
    model: MenuItem[] = [];
    showStorylineWindow: boolean = false;
    storylineInfo: string = '';
    storylineId: string | null = null;

    constructor(private route: ActivatedRoute, private messageService: MessageServiceForComponent) {
    }

    ngOnInit() {
        this.storylineId = this.route.snapshot.queryParams['id'];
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
                        routerLink: ['/dashboard/StorylineList']
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    {
                        label: '故事线信息',
                        icon: 'pi pi-fw pi-align-right',
                        command: (event) => this.showStorylineWindow = true
                    },
                    { label: '添加故事结点', icon: 'pi pi-fw pi-plus' },
                    {
                        label: '预览故事线',
                        icon: 'pi pi-fw pi-eye',
                        routerLink: ['/functions/ViewStoryline'],
                        queryParams: { id: this.storylineId }
                    },
                    {
                        label: '保存故事线',
                        icon: 'pi pi-fw pi-save',
                        command: (event) => this.sendSaveStorylineMessage()
                    },
                    { label: '删除故事线', icon: 'pi pi-fw pi-trash' }
                ]
            }
        ];
    }

    sendSaveStorylineMessage() {
        this.messageService.sendMessage('Save Storyline');
    }
}
