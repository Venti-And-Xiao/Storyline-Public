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
    addStoryboardNodeWindowDisplay: boolean = false;
    storyboardNodeList: any[] = [];
    DescriptionOfTheShots: string = '';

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
                    {
                        label: '添加分镜结点',
                        icon: 'pi pi-fw pi-plus',
                        command: (event) => {
                            this.addStoryboardNodeWindowDisplay = true;
                            this.initAddStoryboardNodeWindow();
                        }
                    },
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

    private initAddStoryboardNodeWindow() {
        fetch('http://127.0.0.1:5000/api/storyboard/user/getStoryboardNode?storyboardId=' + this.storyboardId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboardNodeList = data.data;
            if (this.storyboardNodeList.length == 0) {
                this.storyboardNodeList = [{ storyboardNodeId: -1, ShotNumber: '-1' }];
                this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
            }
        });
    }
}
