import { AfterViewInit, Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from '../app.configurator';
import { LayoutService } from '../../service/layout.service';
import { ApiService } from '../../service/api.service';
import { AppLogo } from '../app.logo';

@Component({
    selector: 'app-topbar-for-editor',
    standalone: true,
    imports: [AppLogo, RouterModule, CommonModule, StyleClassModule, AppConfigurator],
    template: `
        <div class="layout-topbar">
            <div class="layout-topbar-logo-container">
                <div class="layout-menu-button"></div>
                <a class="layout-topbar-logo" (click)="onLogoClick($event)">
                    <svg appLogo width="512" height="512" style="height: 4rem;"></svg>
                    <span>Storyline</span>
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
                        leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true" (click)="closeMoreMenu()">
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
export class AppTopbarForEditor implements AfterViewInit, OnInit {

    @ViewChild('avatarImg') avatarImg!: ElementRef<HTMLImageElement>;

    items!: MenuItem[];

    avatar: string = 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg';
    isLogged: boolean = false;
    isTheMoreMenuShown = false;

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
            } else if (data.status === 'failed' && data.message === '未登录') {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/auth/login';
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
        window.location.href = '/dashboard/search';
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
                window.location.href = '/auth/login';
            } else {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/auth/login';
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

    onLogoClick($event: MouseEvent) {
        window.location.href = '/portal';
    }
}