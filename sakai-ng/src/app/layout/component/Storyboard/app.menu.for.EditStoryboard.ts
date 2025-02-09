import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitemEditStoryboard } from './app.menuitem.for.EditStoryboard';
import { Dialog } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { InputTextarea } from 'primeng/inputtextarea';
import { Button } from 'primeng/button';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemEditStoryboard, RouterModule, Dialog, FormsModule, InputTextarea, Button],
    template: `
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
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
    `
})


export class AppMenuForEditStoryboard implements OnInit {
    model: MenuItem[] = [];
    showStoryboardWindow: boolean = false;
    storyboardInfo: string = '';
    storyboardId: string | null = null;

    constructor(private route: ActivatedRoute) {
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
