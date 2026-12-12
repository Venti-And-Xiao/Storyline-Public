import { redirectToLogin } from '../../pages/auth/session';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { ApiService } from '../service/api.service';

@Component({
    selector: 'app-menu',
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
export class AppMenu {
    model: MenuItem[] = [];

    async ngOnInit() {
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
                headers: { Cookies: document.cookie }
            });
            const account = await response.json();
            if (account.status !== 'success' || !account.uid) {
                if (account.message === '未登录') {
                    redirectToLogin();
                }
                return;
            }
            this.model = [
                {
                    label: '首页',
                    items: [
                        { label: '面板', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] },
                        { label: '搜索', icon: 'pi pi-fw pi-search', routerLink: ['/dashboard/search'] },
                        { label: '门户', icon: 'pi pi-fw pi-arrow-left', routerLink: ['/portal'] },
                        {
                            label: '个人主页',
                            icon: 'pi pi-fw pi-user',
                            routerLink: ['/details/UsrDetail'],
                            queryParams: { userId: account.uid }
                        }
                    ]
                },
                {
                    label: '灵感',
                    items: [
                        {
                            label: '添加一个新的灵感',
                            icon: 'pi pi-fw pi-pen-to-square',
                            routerLink: ['/dashboard/AddInspiration']
                        },
                        {
                            label: '灵感类型',
                            icon: 'pi pi-fw pi-tag',
                            routerLink: ['/dashboard/InspirationType']
                        },
                        {
                            label: '查看灵感',
                            icon: 'pi pi-fw pi-book',
                            routerLink: ['/dashboard/WatchInspiration']
                        }
                    ]
                },
                {
                    label: '故事线',
                    icon: 'pi pi-fw pi-briefcase',
                    items: [
                        {
                            label: '查看故事线',
                            icon: 'pi pi-fw pi-align-right',
                            routerLink: ['/dashboard/StorylineList']
                        },
                        {
                            label: '回收站',
                            icon: 'pi pi-fw pi-trash',
                            routerLink: ['/dashboard/StorylineListTrash']
                        }
                    ]
                },
                {
                    label: '剧本',
                    items: [
                        {
                            label: '查看剧本',
                            icon: 'pi pi-fw pi-list',
                            routerLink: ['/dashboard/ScriptList']
                        },
                        {
                            label: '回收站',
                            icon: 'pi pi-fw pi-trash',
                            routerLink: ['/dashboard/ScriptListTrash']
                        }
                    ]
                },
                {
                    label: '分镜',
                    items: [
                        {
                            label: '查看分镜',
                            icon: 'pi pi-fw pi-table',
                            routerLink: ['/dashboard/StoryboardList']
                        },
                        {
                            label: '回收站',
                            icon: 'pi pi-fw pi-trash',
                            routerLink: ['/dashboard/StoryboardListTrash']
                        }
                    ]
                },
                {
                    label: '剧组',
                    items: [
                        { label: '参加的剧组', icon: 'pi pi-fw pi-users', routerLink: ['/teams/list'] },
                        { label: '管理剧组', icon: 'pi pi-spin pi-cog', routerLink: ['/teams/teamManagement'] }
                    ]
                },
                {
                    label: '用户',
                    icon: 'pi pi-fw pi-user',
                    routerLink: ['/dashboard'],
                    items: [
                        { label: '个人信息', icon: 'pi pi-fw pi-id-card', routerLink: ['/usr/userinfo'] },
                        {
                            label: '编辑个人主页',
                            icon: 'pi pi-fw pi-pencil',
                            routerLink: ['/usr/userinfoUserIndex']
                        },
                        { label: '个人职业资质申请', icon: 'pi pi-fw pi-check', routerLink: ['/usr/userVerify'] }
                    ]
                }
            ];
            if (account.hasJudgingPermission) {
                this.model.push({
                    label: '评审',
                    items: [
                        { label: '评审个人资质', icon: 'pi pi-fw pi-id-card', routerLink: ['/judging/personQualifications'] },
                        { label: '评审团队资质', icon: 'pi pi-fw pi-users', routerLink: ['/judging/teamQualifications'] }
                    ]
                });
            }
            if (account.isWebmaster || account.hasPermissionManagePermission) {
                const items: MenuItem[] = [
                    { label: '用户列表', icon: 'pi pi-fw pi-users', routerLink: ['/dashboard/users'] }
                ];
                if (account.isWebmaster) {
                    items.push({ label: '给予用户权限', icon: 'pi pi-fw pi-user-plus', routerLink: ['/dashboard/givePermission'] });
                }
                this.model.push({ label: '后台', items });
            }
            this.model.push({
                label: '关于',
                items: [
                    { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                    { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                    { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] }
                ]
            });
        } catch (error) {
            console.error('加载菜单失败', error);
        }
    }
}
