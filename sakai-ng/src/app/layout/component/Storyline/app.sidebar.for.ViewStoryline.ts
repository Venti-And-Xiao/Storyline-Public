import { Component, ElementRef } from '@angular/core';
import { AppMenuForViewStoryline } from './app.menu.for.ViewStoryline';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenuForViewStoryline],
    template: `
        <div class="layout-sidebar">
            <app-Storyline-menu></app-Storyline-menu>
        </div>`
})
export class AppSidebarViewStoryline {
    constructor(public el: ElementRef) {
    }
}
