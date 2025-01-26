import {AfterViewInit, Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MenuItem} from 'primeng/api';
import {AppMenuitem} from './app.menuitem.for.userinfo';

@Component({
    selector: 'app-user-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `
        <ul class="layout-menu">
            <ng-container *ngFor="let item of model; let i = index">
                <div style="text-align: center;">
                    <img src="{{avatar}}" alt="avatar" class="layout-avatar"/>
                </div>
            </ng-container>
        </ul> `
})
export class AppMenu implements AfterViewInit {
    model: MenuItem[] = [];

    avatar: string = '';

    ngAfterViewInit(): void {
        fetch('http://127.0.0.1:5000/api/user/avatar', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.avatar = data.avatar;
        }).catch(error => {
            console.error('Error:', error);
        });
    }

}
