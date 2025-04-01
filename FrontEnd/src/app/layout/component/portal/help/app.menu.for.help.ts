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
                    },
                    {
                        label: '反馈中心', icon: 'pi pi-fw pi-comment', command: () => {
                            window.open('https://github.com/Venti-And-Xiao/Storyline-Public/issues');
                        }
                    }
                ]
            },
            {
                label: '登录与注册',
                items: [
                    {
                        label: '登录',
                        icon: 'pi pi-fw pi-sign-in',
                        routerLink: ['/help/login']
                    },
                    {
                        label: '注册',
                        icon: 'pi pi-fw pi-user-plus',
                        routerLink: ['/help/register']
                    },
                    {
                        label: '忘记密码',
                        icon: 'pi pi-fw pi-question',
                        routerLink: ['/help/forgetPassword']
                    }
                ]
            },
            {
                label: '用户中心',
                items: [
                    {
                        label: '个人信息',
                        icon: 'pi pi-fw pi-user',
                        routerLink: ['/help/personalInfoSettings']
                    },
                    {
                        label: '个人介绍',
                        icon: 'pi pi-fw pi-id-card',
                        routerLink: ['/help/userinfoUserIndex']
                    }
                ]
            },
            {
                label: '剧本',
                items: [
                    {
                        label: '剧本列表',
                        icon: 'pi pi-fw pi-list',
                        routerLink: ['/help/scriptList']
                    },
                    {
                        label: '创建剧本',
                        icon: 'pi pi-fw pi-plus',
                        routerLink: ['/help/addScript']
                    },
                    {
                        label: '编辑剧本',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/help/editScript']
                    },
                    {
                        label: '删除剧本',
                        icon: 'pi pi-fw pi-trash',
                        routerLink: ['/help/deleteScript']
                    }
                ]
            },
            {
                label: '故事线',
                items: [
                    {
                        label: '故事线列表',
                        icon: 'pi pi-fw pi-align-right',
                        routerLink: ['/help/StorylineList']
                    },
                    {
                        label: '创建故事线',
                        icon: 'pi pi-fw pi-plus',
                        routerLink: ['/help/AddStoryline']
                    },
                    {
                        label: '编辑故事线',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/help/editStoryline']
                    },
                    {
                        label: '删除故事线',
                        icon: 'pi pi-fw pi-trash',
                        routerLink: ['/help/deleteStoryline']
                    }
                ]
            },
            {
                label: '分镜表',
                items: [
                    {
                        label: '分镜表列表',
                        icon: 'pi pi-fw pi-table',
                        routerLink: ['/help/storyboardList']
                    },
                    {
                        label: '创建分镜表',
                        icon: 'pi pi-fw pi-plus',
                        routerLink: ['/help/addStoryboard']
                    },
                    {
                        label: '编辑分镜表',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/help/editStoryboard']
                    },
                    {
                        label: '删除分镜表',
                        icon: 'pi pi-fw pi-trash',
                        routerLink: ['/help/DeleteStoryboard']
                    }
                ]
            },
            {
                label: '剧组',
                items: [
                    {
                        label: '剧组列表',
                        icon: 'pi pi-fw pi-users',
                        routerLink: ['/help/StaffList']
                    },
                    {
                        label: '创建剧组',
                        icon: 'pi pi-fw pi-plus',
                        routerLink: ['/help/addTeam']
                    },
                    {
                        label: '编辑剧组',
                        icon: 'pi pi-fw pi-pencil',
                        routerLink: ['/help/EditStaff']
                    },
                    {
                        label: '剧组详情',
                        icon: 'pi pi-fw pi-sitemap',
                        routerLink: ['/help/StaffDetail']
                    },
                    {
                        label: '删除剧组',
                        icon: 'pi pi-fw pi-trash',
                        routerLink: ['/help/DeleteStaff']
                    },
                    {
                        label: '招聘',
                        icon: 'pi pi-fw pi-user-plus',
                        routerLink: ['/help/talentDemand']
                    }
                ]
            },
            {
                label: '关于',
                icon: 'pi pi-fw pi-info',
                items: [
                    { label: '版权', icon: 'pi pi-fw pi-info', routerLink: ['/help/CopyrightPage'] },
                    { label: '隐私政策', icon: 'pi pi-fw pi-file-pdf', routerLink: ['/help/PrivacyPolicyPageHelp'] },
                    { label: '用户协议', icon: 'pi pi-fw pi-user', routerLink: ['/help/UserAgreementHelp'] },
                    { label: '致谢', icon: 'pi pi-fw pi-lightbulb', routerLink: ['/help/AcknowledgementsHelp'] }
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
