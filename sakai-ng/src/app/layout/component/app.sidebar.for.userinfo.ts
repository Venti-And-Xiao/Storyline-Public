import {Component, ElementRef} from '@angular/core';
import {AppMenu} from './app.menu.for.userinfo';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenu],
    template: `
        <div class="layout-sidebar">
            <app-user-menu></app-user-menu>
        </div>`
})
export class AppSidebar {
    constructor(public el: ElementRef) {
    }
}
