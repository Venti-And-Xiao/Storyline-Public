import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-empty',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">Empty Page</div>
            <p>Use this page to start from scratch and place your custom content.</p>
        </div>
    `
})
export class EditStoryboard implements OnInit {
    constructor(private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('New Page Title');
    }
}
