import {Component, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';


@Component({
    selector: 'app-user-info-detail',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">User Info Detail</div>
            <p>Use this page to start from scratch and place your custom content.</p>
            <div *ngIf="userId">
                <p>User ID: {{ userId }}</p>
            </div>
        </div>
    `
})


export class UserInfoDetail implements OnInit {
    userId: string | null = null;

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
        });
    }
}
