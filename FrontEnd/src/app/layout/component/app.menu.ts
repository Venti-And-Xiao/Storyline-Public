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

    currentUid: any;

    ngOnInit() {
        fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                console.log(data);
            } else if (data.status === 'fail' && data.message === '未登录') {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/login';
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.currentUid = data.uid.toString();
            if (data.isWebmaster == true) {
                this.model = [
                    {
                        label: '首页',
                        items: [
                            { label: '留白', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] },
                            { label: '搜索', icon: 'pi pi-fw pi-search', routerLink: ['/dashboard/search'] },
                            { label: '门户', icon: 'pi pi-fw pi-arrow-left', routerLink: ['/portal'] },
                            {
                                label: '个人主页',
                                icon: 'pi pi-fw pi-user',
                                routerLink: ['/details/UsrDetail'],
                                queryParams: { userId: this.currentUid }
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
                                label: '废纸篓',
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
                                label: '废纸篓',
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
                                label: '废纸篓',
                                icon: 'pi pi-fw pi-trash',
                                routerLink: ['/dashboard/StoryboardListTrash']
                            }
                        ]
                    },
                    {
                        label: '用户',
                        icon: 'pi pi-fw pi-user',
                        items: [
                            { label: '个人信息', icon: 'pi pi-fw pi-id-card', routerLink: ['/usr/userinfo'] },
                            {
                                label: '编辑个人主页',
                                icon: 'pi pi-fw pi-pencil',
                                routerLink: ['/usr/userinfoUserIndex']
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
                        label: '后台',
                        icon: 'pi pi-fw pi-user-plus',
                        items: [
                            {
                                label: '用户列表',
                                icon: 'pi pi-fw pi-users',
                                routerLink: ['/dashboard/users']
                            },
                            {
                                label: '给予用户权限',
                                icon: 'pi pi-fw pi-user-plus',
                                routerLink: ['/dashboard/givePermission']
                            }
                        ]
                    },
                    {
                        label: '关于',
                        icon: 'pi pi-fw pi-info',
                        items: [
                            { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                            { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                            { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] },
                            { label: '致谢', icon: 'pi pi-fw pi-lightbulb', routerLink: ['/dashboard/Acknowledgements'] }
                        ]
                    }
                ];
            } else if (data.hasJudgingPermission === true) {
                this.model = [
                    {
                        label: '首页',
                        items: [
                            { label: '留白', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] },
                            { label: '搜索', icon: 'pi pi-fw pi-search', routerLink: ['/dashboard/search'] },
                            { label: '门户', icon: 'pi pi-fw pi-arrow-left', routerLink: ['/portal'] },
                            {
                                label: '个人主页',
                                icon: 'pi pi-fw pi-user',
                                routerLink: ['/details/UsrDetail'],
                                queryParams: { userId: this.currentUid }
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
                        label: '用户',
                        icon: 'pi pi-fw pi-user',
                        routerLink: ['/dashboard'],
                        items: [
                            { label: '个人信息', icon: 'pi pi-fw pi-id-card', routerLink: ['/usr/userinfo'] },
                            {
                                label: '编辑个人主页',
                                icon: 'pi pi-fw pi-pencil',
                                routerLink: ['/usr/userinfoUserIndex']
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
                        label: '评审',
                        icon: 'pi pi-fw pi-star',
                        routerLink: ['/judging'],
                        items: [
                            //{ label: '评审面板', icon: 'pi pi-fw pi-table', routerLink: ['/judging'] },
                            { label: '评审个人资质', icon: 'pi pi-fw pi-id-card', routerLink: ['/judging/personQualifications'] },
                            { label: '评审团队资质', icon: 'pi pi-fw pi-users', routerLink: ['/judging/teamQualifications'] }
                        ]
                    },
                    {
                        label: '关于',
                        icon: 'pi pi-fw pi-info',
                        items: [
                            { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                            { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                            { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] },
                            { label: '致谢', icon: 'pi pi-fw pi-lightbulb', routerLink: ['/dashboard/Acknowledgements'] }
                        ]
                    }
                ];
            } else if (data.hasPermissionManagePermission === true) {
                this.model = [
                    {
                        label: '首页',
                        items: [
                            { label: '留白', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard'] },
                            { label: '搜索', icon: 'pi pi-fw pi-search', routerLink: ['/dashboard/search'] },
                            { label: '门户', icon: 'pi pi-fw pi-arrow-left', routerLink: ['/portal'] },
                            {
                                label: '个人主页',
                                icon: 'pi pi-fw pi-user',
                                routerLink: ['/details/UsrDetail'],
                                queryParams: { userId: this.currentUid }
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
                        routerLink: ['/pages'],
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
                            { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                            { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                            { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] }
                        ]
                    },
                    {
                        label: '后台',
                        icon: 'pi pi-fw pi-user-plus',
                        routerLink: ['/dashboard'],
                        items: [
                            {
                                label: '给予用户权限',
                                icon: 'pi pi-fw pi-user-plus',
                                routerLink: ['/dashboard/givePermission']
                            }
                        ]
                    },
                    {
                        label: '关于',
                        icon: 'pi pi-fw pi-info',
                        items: [
                            { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                            { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                            { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] },
                            { label: '致谢', icon: 'pi pi-fw pi-lightbulb', routerLink: ['/dashboard/Acknowledgements'] }
                        ]
                    }
                ];
            } else {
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
                                queryParams: { userId: this.currentUid }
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
                        routerLink: ['/pages'],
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
                    },
                    {
                        label: '关于',
                        icon: 'pi pi-fw pi-info',
                        items: [
                            { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/dashboard/CopyrightPage'] },
                            { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/dashboard/PrivacyPolicyPage'] },
                            { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/dashboard/UserAgreement'] },
                            { label: '致谢', icon: 'pi pi-fw pi-lightbulb', routerLink: ['/dashboard/Acknowledgements'] }
                        ]
                    }
                ];
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }
}
