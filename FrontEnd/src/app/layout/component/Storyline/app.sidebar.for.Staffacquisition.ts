import { Component, ElementRef } from '@angular/core';
import { AppMenuForStaffacquisition } from './app.menu.for.Staffacquisition';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [AppMenuForStaffacquisition],
    template: `
        <div class="layout-sidebar">
            <app-Staffacquisition-menu></app-Staffacquisition-menu>
        </div>
        `
})
export class AppSidebarStaffacquisition {
    constructor(public el: ElementRef) {
    }
}
