import { redirectToLogin } from '../../pages/auth/session';
import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from './app.configurator';
import { LayoutService } from '../service/layout.service';
import { MessageServiceForComponent } from '../../pages/service/sendMessage';
import { ApiService } from '../service/api.service';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { AppLogo } from './app.logo';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [AppLogo, RouterModule, CommonModule, StyleClassModule, AppConfigurator, OverlayBadgeModule],
    template: `
        <div class="layout-topbar">
            <div class="layout-topbar-logo-container" style="width: 14rem;">
                <button class="layout-menu-button layout-topbar-action"
                        (click)="processMenuClick($event)">
                    <i class="pi pi-bars"></i>
                </button>
                <a class="layout-topbar-logo" style="height: 4rem;" (click)="navigateToPortal()">
                    <svg appLogo width="512" height="512" style="height: 4rem;"></svg>
                    <span>Storyline</span>
                </a>
            </div>

            <div class="hidden md:flex whitespace-nowrap">
                <a (click)="GoToHome()">
                    <span class="underline-animation bettweenText-baseAndText-lg">首页</span>
                </a>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                <a (click)="GoToDashboard()">
                    <span class="underline-animation bettweenText-baseAndText-lg">仪表板</span>
                </a>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                <a (click)="GoToDocs()">
                    <span class="underline-animation bettweenText-baseAndText-lg">帮助文档</span>
                </a>
            </div>

            <div class="layout-topbar-actions">
                <div class=" layout-config-menu
            ">
                    <button type="button" class="layout-topbar-action" (click)="toggleDarkMode()">
                        <i [ngClass]="{ 'pi ': true, 'pi-moon': layoutService.isDarkTheme(), 'pi-sun': !layoutService.isDarkTheme() }"></i>
                    </button>
                    <div class="relative">
                        <button
                            class="layout-topbar-action layout-topbar-action-highlight"
                            pStyleClass="@next"
                            enterFromClass="hidden"
                            enterActiveClass="animate-scalein"
                            leaveToClass="hidden"
                            leaveActiveClass="animate-fadeout"
                            [hideOnOutsideClick]="true"
                        >
                            <i class="pi pi-palette"></i>
                        </button>
                        <app-configurator />
                    </div>
                </div>

                <button class="layout-topbar-menu-button layout-topbar-action" aria-label="更多操作" pStyleClass="@next"
                        enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden"
                        leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true" (click)="closeMoreMenu()">
                    <i class="pi pi-ellipsis-v"></i>
                </button>

                <div class="layout-topbar-menu hidden lg:block" id="topbar-menu">
                    <div class="layout-topbar-menu-content items-center">
                        <div class="md:hidden w-full">
                            <button class="layout-topbar-action" (click)="GoToHome()"><i class="pi pi-home"></i>首页</button>
                            <button class="layout-topbar-action" (click)="GoToDashboard()"><i class="pi pi-th-large"></i>仪表板</button>
                            <button class="layout-topbar-action" (click)="GoToDocs()"><i class="pi pi-book"></i>帮助文档</button>
                        </div>
                        <button type="button" class="layout-topbar-action" (click)="openSearch()">
                            <i class="pi pi-search"></i>
                            <span>搜索</span>
                        </button>
                        <p-overlaybadge severity="danger" class="layout-topbar-action"
                                        (click)="GoToMessageIndex()" *ngIf="isLogged && messageCount > 0">
                            <i class="pi pi-inbox" style="position: relative; top: 0.1rem;"></i>
                            <span>消息</span>
                        </p-overlaybadge>
                        <button type="button" class="layout-topbar-action" (click)="GoToMessageIndex()" *ngIf="isLogged && messageCount === 0">
                            <i class="pi pi-inbox"></i>
                            <span>Messages</span>
                        </button>
                        <!--                        <button type="button" class="layout-topbar-action">-->
                        <!--                            <i class="pi pi-calendar"></i>-->
                        <!--                            <span>Calendar</span>-->
                        <!--                        </button>-->
                        <button type="button" class="layout-topbar-action" (click)="Logout()" *ngIf="isLogged">
                            <i class="pi pi-sign-out"></i>
                            <span>登出</span>
                        </button>
                        <button type="button" class="layout-topbar-action" (click)="layoutService.onProfileClick()">
                            <img alt="avatar"
                                 style="width: 2.3rem; height: 2.3rem; border-radius: 50%;" #avatarImg>
                            <span>个人面板</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>`
})
export class AppTopbar implements AfterViewInit, OnInit {

    @ViewChild('avatarImg') avatarImg!: ElementRef<HTMLImageElement>;

    items!: MenuItem[];

    avatar: string = 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg';
    isLogged: boolean = false;
    isTheMoreMenuShown = false;
    isMenuActive = false;
    messageCount: any;

    ngOnInit() {
        const width = window.innerWidth;
        if (width < 1136) {
            this.isTheMoreMenuShown = true;
            if (this.isTheMoreMenuShown) {
                this.closeMoreMenu();
            }
            this.isMenuActive = false;
        } else {
            this.isTheMoreMenuShown = true;
            this.isMenuActive = true;
        }
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        const width = event.target.innerWidth;
        if (width < 1136) {
            if (this.isTheMoreMenuShown) {
                this.closeMoreMenu();
            }
        } else {
            // @ts-ignore
            document.getElementById('topbar-menu').className = 'layout-topbar-menu lg:block';
            this.isTheMoreMenuShown = true;
        }
    }

    countMessage() {
        fetch(ApiService.getApiUrl() + '/api/message/count', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.messageCount = data.count;
            } else {
                this.messageCount = 0;
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngAfterViewInit() {
        fetch(ApiService.getApiUrl() + '/api/user/avatar', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.avatar) {
                this.avatar = data.avatar;
                this.avatarImg.nativeElement.src = this.avatar;
                this.isLogged = true;
                this.countMessage();
            } else if (data.status === 'failed' && data.message === '未登录') {
                redirectToLogin();
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    constructor(public layoutService: LayoutService, private messageService: MessageServiceForComponent) {
    }

    toggleDarkMode() {
        this.layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }

    openSearch() {
        window.location.href = '/dashboard/search';
    }

    Logout() {
        fetch(ApiService.getApiUrl() + '/api/user/logout', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).catch(error => {
            console.error('注销请求失败', error);
        }).finally(() => redirectToLogin(false));
    }

    closeMoreMenu() {
        if (this.isTheMoreMenuShown) {
            this.isTheMoreMenuShown = false;
            // @ts-ignore
            document.getElementById('topbar-menu').className = 'layout-topbar-menu hidden';
        } else {
            // @ts-ignore
            document.getElementById('topbar-menu').className = 'layout-topbar-menu lg:block';
            this.isTheMoreMenuShown = true;
        }
    }

    sendMessage(content: string) {
        this.messageService.sendMessage(content);
    }

    processMenuClick($event: MouseEvent) {
        this.layoutService.onMenuToggle();
        if (this.isMenuActive) {
            this.sendMessage('hide menu');
            this.isMenuActive = false;
        } else {
            this.sendMessage('show menu');
            this.isMenuActive = true;
        }
    }

    GoToMessageIndex() {
        window.location.href = '/dashboard/messageindex';
    }

    navigateToPortal() {
        window.location.href = '/portal';
    }

    GoToHome() {
        window.location.href = '/portal';
    }

    GoToDocs() {
        // routerLink="/help"
        window.location.href = '/help';
    }

    GoToDashboard() {
        window.location.href = '/dashboard';
    }

    protected readonly window = window;
}
