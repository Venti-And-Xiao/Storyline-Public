import { Component, Renderer2, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter } from 'rxjs';
import { AppTopbar } from '../app.topbar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppFooter } from '../app.footer';
import { LayoutService } from '../../service/layout.service';

// The active workspace supplies the actions, so the menu never loads a second copy of the diagram.
export class StorylineMenu {
    readonly actions = signal<{ label: string; icon: string; run: () => void }[]>([]);
}

@Component({
    providers: [StorylineMenu],
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, RouterModule, AppFooter],
    styles: `
        .layout-main-container { height: 100dvh; min-height: 28rem; }
        .layout-main { min-height: 0; padding-bottom: .9rem; }
        @media (max-width: 700px), (max-height: 550px) {
            .layout-main-container { padding: 4.5rem .65rem 0; min-height: 23rem; }
            app-footer { display: none; }
        }
        nav a, nav button { width: 100%; display: flex; gap: .85rem; padding: .95rem; align-items: center;
            color: var(--text-color); border-radius: .65rem; cursor: pointer; }
        nav :is(a, button):is(:hover, :focus-visible) { background: var(--surface-hover); }
        nav button:nth-of-type(2) { margin-top: 1.4rem; }
        nav .pi { color: var(--text-color-secondary); }
    `,
    template: `
        <div class="layout-wrapper" [ngClass]="containerClass">
            <app-topbar></app-topbar>
            <nav class="layout-sidebar" aria-label="故事线菜单">
                <a routerLink="/dashboard"><i class="pi pi-home"></i>返回到用户面板</a>
                @for (action of menu.actions(); track action.label) {
                    <button type="button" (click)="hideMenu(); action.run()">
                        <i [class]="'pi pi-' + action.icon"></i>{{ action.label }}
                    </button>
                }
            </nav>
            <div class="layout-main-container">
                <div class="layout-main">
                    <router-outlet></router-outlet>
                </div>
                <app-footer></app-footer>
            </div>
            <div class="layout-mask animate-fadein"></div>
        </div> `
})
export class StorylineLayout {
    private menuOutsideClickListener?: () => void;

    constructor(
        public menu: StorylineMenu,
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router
    ) {
        this.layoutService.overlayOpen$.pipe(takeUntilDestroyed()).subscribe(() => {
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

        this.router.events.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed()).subscribe(() => {
            this.hideMenu();
        });
    }

    isOutsideClicked(event: MouseEvent) {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarEl = document.querySelector('.layout-menu-button');
        const eventTarget = event.target as Node;

        return !(sidebarEl?.isSameNode(eventTarget) || sidebarEl?.contains(eventTarget) || topbarEl?.isSameNode(eventTarget) || topbarEl?.contains(eventTarget));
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
        this.hideMenu();
    }
}
