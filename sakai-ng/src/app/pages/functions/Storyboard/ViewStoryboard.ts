import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-view-storyline',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">View Storyline</div>
            <p>Storyline ID: {{ storylineId }}</p>
        </div>
    `
})
export class ViewStoryboard implements OnInit {
    storylineId: string | null = null;

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            this.storylineId = params.get('id');
        });
    }
}
