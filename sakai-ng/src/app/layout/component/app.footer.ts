import { Component } from '@angular/core';

@Component({
    standalone: true,
    selector: 'app-footer',
    template: `
        <div class="layout-footer">
            Storyline 基于<a href="https://sakai.primeng.org" target="_blank" rel="noopener noreferrer"
                             class="text-primary font-bold hover:underline">SAKAI</a>编写，<a
            href="https://sakai.primeng.org" target="_blank" rel="noopener noreferrer"
            class="text-primary font-bold hover:underline">SAKAI</a>由
            <a href="https://primeng.org" target="_blank" rel="noopener noreferrer"
               class="text-primary font-bold hover:underline">PrimeNG</a>
            开发
        </div>`
})
export class AppFooter {
}
