import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-dashboard',
    imports: [],
    standalone: true,
    template: `
        <div class="grid grid-cols-12 gap-8">
        </div>
    `
})
export class Dashboard implements OnInit {
    constructor(private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('仪表板 | Storyline');
    }
}
