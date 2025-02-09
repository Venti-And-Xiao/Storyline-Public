import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { AppMenuitemEditStoryboard } from './app.menuitem.for.EditStoryboard';
import { Dialog } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextarea } from 'primeng/inputtextarea';
import { Button } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { InputText } from 'primeng/inputtext';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemEditStoryboard, RouterModule, Dialog, FormsModule, InputTextarea, Button, ToastModule, InputText],
    template: `
        <p-toast />
        <p-dialog header="故事线信息" [(visible)]="showStoryboardWindow" modal="modal" [responsive]="true"
                  [style]="{width: '40%', height: '40%'}">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <textarea pInputTextarea type="text" [(ngModel)]="storyboardInfo" placeholder=""
                              style="height: 10rem; width: 35rem;"></textarea>
                </div>
                <div class="flex gap-4">
                    <p-button label="保存" icon="pi pi-check" (click)="showStoryboardWindow = false"></p-button>
                </div>
            </div>
        </p-dialog>
        <p-dialog header="添加分镜" [(visible)]="addStoryboardNodeWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span>镜号</span>
                <input pInputText type="text" placeholder="请输入镜号" />
                <span>镜头运动</span>
                <input pInputText type="text" placeholder="请输入镜头运动" />
                <span>镜头景别</span>
                <input pInputText type="text" placeholder="请输入镜头景别" />
                <span>时长（hh:mm:ss）</span>
                <input pInputText type="text" placeholder="请输入时长" />
                <span>音乐音响</span>
                <input pInputText type="text" placeholder="请输入音乐音响" />
                <span>画面内容描述</span>
                <input pInputText type="text" placeholder="请输入画面内容描述" />
                <span>人声</span>
                <input pInputText type="text" placeholder="请输入人声" />
                <span>视频url</span>
                <input pInputText type="text" placeholder="请输入视频url" />
                <span>它的前一个镜头</span>
                <input pInputText type="text" placeholder="请输入它的前一个镜头" />
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" />
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `,
    providers: [MessageService]
})


export class AppMenuForEditStoryboard implements OnInit {
    model: MenuItem[] = [];
    showStoryboardWindow: boolean = false;
    storyboardInfo: string = '';
    storyboardId: string | null = null;
    addStoryboardNodeWindowDisplay: boolean = true;

    constructor(private route: ActivatedRoute, private service: MessageService) {
    }

    ngOnInit() {
        this.storyboardId = this.route.snapshot.queryParams['id'];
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
                        label: '返回到分镜表列表',
                        icon: 'pi pi-fw pi-list',
                        routerLink: ['/dashboard/StoryboardList']
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    {
                        label: '分镜表信息',
                        icon: 'pi pi-fw pi-align-right',
                        command: (event) => this.showStoryboardWindow = true
                    },
                    { label: '添加分镜结点', icon: 'pi pi-fw pi-plus' },
                    {
                        label: '预览分镜表',
                        icon: 'pi pi-fw pi-eye',
                        routerLink: ['/functions/ViewStoryboard'],
                        queryParams: { id: this.storyboardId }
                    },
                    { label: '保存分镜表', icon: 'pi pi-fw pi-save' },
                    { label: '删除分镜表', icon: 'pi pi-fw pi-trash' }
                ]
            }
        ];
    }
}
