import { AfterViewInit, Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from '../app.configurator';
import { LayoutService } from '../../service/layout.service';
import { ApiService } from '../../service/api.service';
import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { AppLogo } from '../app.logo';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [AppLogo, RouterModule, CommonModule, StyleClassModule, AppConfigurator, OverlayBadgeModule],
    template: `
        <div class="layout-topbar">
            <div class="layout-topbar-logo-container-for-portal">
                <a class="layout-topbar-logo" style="height: 4rem;" (click)="onLogoClick()">
                    <svg appLogo width="512" height="512" style="height: 4rem;"></svg>
                    <span>Storyline</span>
                </a>
            </div>

            <div class="flex">
                <div style="width: 1em"></div>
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
                <div class="layout-config-menu">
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

                <button class="layout-topbar-menu-button layout-topbar-action" pStyleClass="@next"
                        enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden"
                        leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true">
                    <i class="pi pi-ellipsis-v"></i>
                </button>

                <div class="layout-topbar-menu hidden lg:block" id="topbar-menu">
                    <div class="layout-topbar-menu-content">
                        <button type="button" class="layout-topbar-action" (click)="openSearch()">
                            <i class="pi pi-search"></i>
                            <span>搜索</span>
                        </button>
                        <!--                        <button type="button" class="layout-topbar-action">-->
                        <!--                            <i class="pi pi-calendar"></i>-->
                        <!--                            <span>Calendar</span>-->
                        <!--                        </button>-->
                        <!--                        <button type="button" class="layout-topbar-action">-->
                        <!--                            <i class="pi pi-inbox"></i>-->
                        <!--                            <span>Messages</span>-->
                        <!--                        </button>-->
                        <p-overlaybadge severity="danger" class="layout-topbar-action"
                                        (click)="GoToMessageIndex()" *ngIf="isLogged && messageCount > 0">
                            <i class="pi pi-inbox" style="position: relative; top: 0.1rem;"></i>
                            <span>消息</span>
                        </p-overlaybadge>
                        <button type="button" class="layout-topbar-action" (click)="GoToMessageIndex()" *ngIf="isLogged && messageCount === 0">
                            <i class="pi pi-inbox"></i>
                            <span>消息</span>
                        </button>
                        <button type="button" class="layout-topbar-action" (click)="Logout()" *ngIf="isLogged">
                            <i class="pi pi-sign-out"></i>
                            <span>登出</span>
                        </button>
                        <button type=" button" class="layout-topbar-action" (click)="GoToProfile()">
                            <img alt="avatar"
                                 style="width: 2.3rem; height: 2.3rem; border-radius: 50%;" #avatarImg />
                            <span>个人主页</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>`
})
export class AppTopbarForPortal implements AfterViewInit {
    @ViewChild('avatarImg') avatarImg!: ElementRef<HTMLImageElement>;

    items!: MenuItem[];

    avatar: string = 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg';
    yourId: string | undefined;
    isLogged: boolean = false;
    isTheMoreMenuShown = false;
    messageCount: number;

    ngOnInit() {
        const width = window.innerWidth;
        if (width < 1136) {
            this.isTheMoreMenuShown = true;
            if (this.isTheMoreMenuShown) {
                this.closeMoreMenu();
            }
        } else {
            this.isTheMoreMenuShown = true;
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

    GoToMessageIndex() {
        window.location.href = '/dashboard/messageindex';
    }

    ngAfterViewInit() {
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'failed' && data.message === '未登录') {
                this.avatar = 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg';
                this.avatarImg.nativeElement.src = this.avatar;
            } else {
                this.avatar = data.avatar;
                this.avatarImg.nativeElement.src = this.avatar;
                this.yourId = data.uid.toString();
                this.isLogged = true;
                this.countMessage();
            }
            console.log('Avatar:', this.avatar);
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    constructor(public layoutService: LayoutService) {
    }

    toggleDarkMode() {
        this.layoutService.layoutConfig.update((state) => ({ ...state, darkTheme: !state.darkTheme }));
    }

    openSearch() {
        window.location.href = '/portal/search';
    }

    GoToProfile() {
        if (this.isLogged === false || this.yourId === undefined) {
            window.location.href = '/login';
        } else {
            window.location.href = '/details/UsrDetail?userId=' + encodeURIComponent(this.yourId);
        }
    }

    GoToDashboard() {
        window.location.href = '/dashboard';
    }

    Logout() {
        fetch(ApiService.getApiUrl() + '/api/user/logout', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.reload();
            } else {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            }
        }).catch(error => {
            console.error('Error:', error);
        });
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

    onLogoClick() {
        window.location.href = '/portal';
    }

    GoToHome() {
        window.location.href = '/portal';
    }

    GoToDocs() {
        // routerLink="/help"
        window.location.href = '/help';
    }
}
