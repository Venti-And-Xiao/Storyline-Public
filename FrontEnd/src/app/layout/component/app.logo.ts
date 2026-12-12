import { Component } from '@angular/core';

// Keep the SVG host in the page layout. The shared paths inherit the active
// theme color from <use>, so the asset can be cached across theme changes.
@Component({
    selector: 'svg[appLogo]',
    standalone: true,
    host: {
        version: '1.0',
        xmlns: 'http://www.w3.org/2000/svg',
        viewBox: '0 0 652.252536 510.414959',
        preserveAspectRatio: 'xMidYMid meet'
    },
    template: '<svg:use href="assets/img/storyline-logo.svg#logo" fill="var(--primary-color)" />'
})
export class AppLogo {}
