import { AfterViewInit, Component, Renderer2, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from '../app.topbar';
import { AppSidebarEditStoryline } from './app.sidebar.for.EditStoryline';
import { AppFooter } from '../app.footer';
import { LayoutService } from '../../service/layout.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, AppSidebarEditStoryline, RouterModule, AppFooter],
    template: `
        <div class="layout-wrapper" [ngClass]="containerClass">
            <app-topbar></app-topbar>
            <app-sidebar></app-sidebar>
            <div class="layout-main-container">
                <div class="layout-main">
                    <router-outlet></router-outlet>
                </div>
                <app-footer></app-footer>
            </div>
            <div class="layout-mask animate-fadein"></div>
        </div> `
})
export class AppLayoutForEditStoryline implements AfterViewInit {
    overlayMenuOpenSubscription: Subscription;

    menuOutsideClickListener: any;

    @ViewChild(AppSidebarEditStoryline) appSidebar!: AppSidebarEditStoryline;

    @ViewChild(AppTopbar) appTopbar!: AppTopbar;

    constructor(
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router
    ) {
        this.overlayMenuOpenSubscription = this.layoutService.overlayOpen$.subscribe(() => {
            if (!this.menuOutsideClickListener) {
                this.menuOutsideClickListener = this.renderer.listen('document', 'click', (event) => {
                    if (this.isOutsideClicked(event)) {
                        this.hideMenu();
                    }
                });
            }

            if (this.layoutService.layoutState().staticMenuMobileActive) {
                this.blockBodyScroll();
            }
        });

        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.hideMenu();
        });
    }

    isOutsideClicked(event: MouseEvent) {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarEl = document.querySelector('.layout-menu-button');
        const eventTarget = event.target as Node;

        return !(sidebarEl?.isSameNode(eventTarget) || sidebarEl?.contains(eventTarget) || topbarEl?.isSameNode(eventTarget) || topbarEl?.contains(eventTarget));
    }

    ngAfterViewInit() {
        const shareId: string = '';
        if (!shareId) return;
        const script = this.renderer.createElement('script');
        script.type = 'text/javascript';
        script.src = 'https://cloud.fastgpt.cn/js/iframe.js';
        script.id = 'chatbot-iframe';
        script.defer = true;
        script.setAttribute('data-bot-src', 'https://cloud.fastgpt.cn/chat/share?shareId=' + encodeURIComponent(shareId));
        script.setAttribute('data-default-open', 'false');
        script.setAttribute('data-drag', 'false');
        script.setAttribute('data-open-icon', 'data:image/png;base64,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');
        script.setAttribute('data-close-icon', 'data:image/svg+xml;base64,PHN2ZyB0PSIxNjkwNTM1NDQxNTI2IiBjbGFzcz0iaWNvbiIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCIgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHAtaWQ9IjYzNjciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIj48cGF0aCBkPSJNNTEyIDEwMjRBNTEyIDUxMiAwIDEgMSA1MTIgMGE1MTIgNTEyIDAgMCAxIDAgMTAyNHpNMzA1Ljk1NjU3MSAzNzAuMzk1NDI5TDQ0Ny40ODggNTEyIDMwNS45NTY1NzEgNjUzLjYwNDU3MWE0NS41NjggNDUuNTY4IDAgMSAwIDY0LjQzODg1OCA2NC40Mzg4NThMNTEyIDU3Ni41MTJsMTQxLjYwNDU3MSAxNDEuNTMxNDI5YTQ1LjU2OCA0NS41NjggMCAwIDAgNjQuNDM4ODU4LTY0LjQzODg1OEw1NzYuNTEyIDUxMmwxNDEuNTMxNDI5LTE0MS42MDQ1NzFhNDUuNTY4IDQ1LjU2OCAwIDEgMC02NC40Mzg4NTgtNjQuNDM4ODU4TDUxMiA0NDcuNDg4IDM3MC4zOTU0MjkgMzA1Ljk1NjU3MWE0NS41NjggNDUuNTY4IDAgMCAwLTY0LjQzODg1OCA2NC40Mzg4NTh6IiBmaWxsPSIjNGU4M2ZkIiBwLWlkPSI2MzY4Ij48L3BhdGg+PC9zdmc+');
        this.renderer.appendChild(document.body, script);
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({
            ...prev,
            overlayMenuActive: false,
            staticMenuMobileActive: false,
            menuHoverActive: false
        }));
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }
        this.unblockBodyScroll();
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(new RegExp('(^|\\b)' + 'blocked-scroll'.split(' ').join('|') + '(\\b|$)', 'gi'), ' ');
        }
    }

    get containerClass() {
        return {
            'layout-overlay': this.layoutService.layoutConfig().menuMode === 'overlay',
            'layout-static': this.layoutService.layoutConfig().menuMode === 'static',
            'layout-static-inactive': this.layoutService.layoutState().staticMenuDesktopInactive && this.layoutService.layoutConfig().menuMode === 'static',
            'layout-overlay-active': this.layoutService.layoutState().overlayMenuActive,
            'layout-mobile-active': this.layoutService.layoutState().staticMenuMobileActive
        };
    }

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }
}
