import { Component, ElementRef } from '@angular/core';
import { AppMenuForViewStoryboard } from './app.menu.for.ViewStoryboard';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenuForViewStoryboard],
    template: `
        <div class="layout-sidebar">
            <app-Storyline-menu></app-Storyline-menu>
        </div>`
})
export class AppSidebarViewStoryboard {
    constructor(public el: ElementRef) {
    }
}
