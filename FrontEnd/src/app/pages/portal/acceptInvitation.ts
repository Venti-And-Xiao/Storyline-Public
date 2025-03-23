import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-accept-invitation',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">已同意邀请函</div>
            <p>您已成功加入团队。</p>
        </div>
    `
})
export class AcceptInvitation {
    reference: any;
    private InvitationHashId: any;
    private teamId: bigint;

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit() {
        this.teamId = this.route.snapshot.queryParams['teamId'];
        this.InvitationHashId = this.route.snapshot.queryParams['InvitationHashId'];
        this.reference = this.route.snapshot.queryParams['reference'];
        fetch(ApiService.getApiUrl() + '/api/team/invitation/acception?InvitationHashId=' + this.InvitationHashId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                console.log('success');
                window.location.replace(this.reference);
            } else {
                console.log('error');
            }
        });
    }
}
