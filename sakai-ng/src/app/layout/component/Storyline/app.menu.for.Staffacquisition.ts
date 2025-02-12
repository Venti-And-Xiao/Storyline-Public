import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitemViewStoryline } from './app.menuitem.for.ViewStoryline';

@Component({
    selector: 'app-Staffacquisition-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitemViewStoryline, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <li *ngIf="!item.separator" app-menuitem [item]="item" [index]="i" [root]="true" (selectedTabIdChange)="onTabChange($event, item.id)"></li>
                <li *ngIf="item.separator" class="menu-separator"></li>
            </ng-container>
        </ul>
     `
})
export class AppMenuForStaffacquisition implements OnInit {
    model: MenuItem[] = [];
    selectedTabChange: string | undefined = 'jobPostings';

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit() {
        this.model = [
            {
                label: '操作',
                items: [
                    {
                        label: '返回到首页',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/portal']
                    },
                ]
            },
            {
                label: '选择',
                items: [
                    { label: '招聘信息', icon: 'pi pi-fw pi-align-right', routerLink:['/portal/staffacquisition/recruit'] },
                    { label: '应聘信息', icon: 'pi pi-fw pi-align-right' }
                ]
            }
        ];
    }
    onTabChange(event: Event,tabId: string | undefined) {
        this.selectedTabChange = tabId;
    }
}