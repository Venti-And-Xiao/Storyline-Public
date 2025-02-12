import { Component, ElementRef } from '@angular/core';
import { AppMenu } from './app.menu.for.userinfo';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenu],
    template: `
        <div class="layout-sidebar"
             style="width: 20rem !important; height: calc(100vh - 8rem) !important; top: 6rem !important; left: 2rem !important; transition: transform var(--layout-section-transition-duration), left var(--layout-section-transition-duration) !important; background-color: var(--surface-overlay) !important; border-radius: var(--content-border-radius) !important; padding: 0.5rem 1.5rem !important; overflow-y: auto !important; transform: translateX(0) !important;">
            <app-user-menu></app-user-menu>
        </div>`
})
export class AppSidebar {
    constructor(public el: ElementRef) {
    }
}
