import { Component, ElementRef } from '@angular/core';
import { AppMenuForEditStoryline } from './app.menu.for.EditStoryboard';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenuForEditStoryline],
    template: `
        <div class="layout-sidebar">
            <app-Storyline-menu></app-Storyline-menu>
        </div>`
})
export class AppSidebarEditStoryboard {
    constructor(public el: ElementRef) {
    }
}
