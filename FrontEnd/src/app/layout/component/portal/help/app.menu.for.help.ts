import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { visible } from 'ansi-colors';
import { ToastModule } from 'primeng/toast';
import { AppMenuitem } from '../../app.menuitem';


@Component({
    selector: 'app-help-menu',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, ToastModule, AppMenuitem],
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
export class AppMenu implements AfterViewInit, OnInit {

    ngOnInit(): void {
        this.model = [
            {
                label: '开始',
                items: [
                    {
                        label: '欢迎页',
                        icon: 'pi pi-fw pi-home',
                        routerLink: ['/help']
                    },
                    {
                        label: '返回之前的页面',
                        icon: 'pi pi-fw pi-arrow-left',
                        command: () => {
                            window.history.back();
                        }
                    }
                ]
            },
            {
                label: '登录与注册',
                items: []
            },
            {
                label: '关于',
                icon: 'pi pi-fw pi-info',
                items: [
                    { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/help/CopyrightPage'] }
                ]
            }
        ];
    }

    ngAfterViewInit(): void {
    }

    model: MenuItem[] = [];

    constructor(private route: ActivatedRoute, private service: MessageService) {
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

    editUserInfo() {
        window.location.href = '/usr/userinfo';
    }

    protected readonly visible = visible;
}
