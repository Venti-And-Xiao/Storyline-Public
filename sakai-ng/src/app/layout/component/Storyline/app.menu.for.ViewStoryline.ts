import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from '../app.menuitem';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul> `
})
export class AppMenuForEditStoryline {
    model: MenuItem[] = [];

    ngOnInit() {
        this.model = [
            {
                label: '特别操作',
                items: [
                    {
                        label: '返回到用户面板',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/dashboard']
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    { label: '故事线信息', icon: 'pi pi-fw pi-align-right' },
                    { label: '添加故事结点', icon: 'pi pi-fw pi-plus' },
                    { label: '预览故事线', icon: 'pi pi-fw pi-eye' },
                    { label: '保存故事线', icon: 'pi pi-fw pi-save' },
                    { label: '删除故事线', icon: 'pi pi-fw pi-trash' }
                ]
            }
        ];
    }
}
