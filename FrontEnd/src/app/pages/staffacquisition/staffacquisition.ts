import { AppSidebarStaffacquisition } from '../../layout/component/Storyline/app.sidebar.for.Staffacquisition';
import { Table, TableModule } from 'primeng/table';
import { ActivatedRoute, RouterLink, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { TalentsDemand } from '../service/talentsdemand.service';
import { NgModule } from '@angular/core';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-staffacquisition',
    standalone: true,
    imports: [AppSidebarStaffacquisition, RouterModule, TableModule],
    template: `
        <app-sidebar></app-sidebar>
        <div class="layout-main-center" style="margin-left:25% ;margin-right:3%">
            <div class="layout-main">
                <br>
                <div class="font-semibold text-xl mb-4">人员招募</div>
                <br>
                <router-outlet></router-outlet>
            <div>
        </div>
    `
})
export class Staffacquisition implements AfterViewInit {
    @ViewChild('filter') filter!: ElementRef;
    model: MenuItem[] = [];
    selectedTabChange: string = 'jobPostings';
    talentsdemand1: TalentsDemand[] = [];

    constructor(private route: ActivatedRoute) {
    }

    ngAfterViewInit(): void {
        let cookies = document.cookie.split(';');
        let cookieMap = new Map<string, string>();
        cookies.forEach(cookie => {
            let [key, value] = cookie.split('=');
            if (key && value) {
                cookieMap.set(key.trim(), value.trim());
            }
        });
        if (cookieMap.has('token')) {
            fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                console.log(data);
                if (data.status === 'success') {
                    console.log('Login success');
                } else {
                    console.log('Login failed');
                    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                    window.location.href = '/login';
                }
            }).catch(error => {
                console.error('Error:', error);
            });
        }
    }
}
