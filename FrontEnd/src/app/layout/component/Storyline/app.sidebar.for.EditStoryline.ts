import { Component, ElementRef } from '@angular/core';
import { AppMenuForEditStoryline } from './app.menu.for.EditStoryline';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenuForEditStoryline],
    template: `
        <div class="layout-sidebar">
            <app-Storyline-menu></app-Storyline-menu>
        </div>`
})
export class AppSidebarEditStoryline {
    constructor(public el: ElementRef) {
    }
}
