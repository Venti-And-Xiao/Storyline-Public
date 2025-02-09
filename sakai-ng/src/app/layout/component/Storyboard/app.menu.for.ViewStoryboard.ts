import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitemViewStoryboard } from './app.menuitem.for.ViewStoryboard';

@Component({
    selector: 'app-Storyline-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemViewStoryboard, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul> `
})
export class AppMenuForViewStoryboard implements OnInit {
    model: MenuItem[] = [];

    StoryboardId: string | null = null;

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit() {
        this.StoryboardId = this.route.snapshot.queryParams['id'];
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
                    },
                    {
                        label: '编辑分镜表',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/functions/editStoryboard'],
                        queryParams: { id: this.StoryboardId }
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    { label: '故事线信息', icon: 'pi pi-fw pi-align-right' }
                ]
            }
        ];
    }
}
