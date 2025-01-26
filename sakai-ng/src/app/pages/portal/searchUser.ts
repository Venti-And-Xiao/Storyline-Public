import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { InputIconModule } from 'primeng/inputicon';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { SliderModule } from 'primeng/slider';
import { ProgressBarModule } from 'primeng/progressbar';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ToastModule } from 'primeng/toast';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RatingModule } from 'primeng/rating';
import { RippleModule } from 'primeng/ripple';
import { IconFieldModule } from 'primeng/iconfield';

interface expandedRows {
    [key: string]: boolean;
}

@Component({
    selector: 'app-searchUser',
    standalone: true,
    imports: [
        FormsModule,
        TableModule,
        MultiSelectModule,
        SelectModule,
        InputIconModule,
        TagModule,
        InputTextModule,
        SliderModule,
        ProgressBarModule,
        ToggleButtonModule,
        ToastModule,
        CommonModule,
        FormsModule,
        ButtonModule,
        RatingModule,
        RippleModule,
        IconFieldModule
    ],
    template: `
        <div class="card flex w-ful gap-4">
            <input pInputText type="text" placeholder="Search User" class="p-inputtext p-component p-filled w-full"
                   [(ngModel)]="searchUser1">
            <button type="button" class="p-button p-component p-button-text p-button-icon-only"
                    (click)="searchUserGo()">
                <div class="flex items-center gap-2">
                    <span class="p-button-icon pi pi-search"></span>
                    <span class="p-button-text p-clickable">Search</span>
                </div>
            </button>
        </div>
    `
})

export class SearchUser {
    searchUser1: any;

    searchUserGo() {
        fetch('http://127.0.0.1:5000/api/user/searchUser', {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                searchUser: this.searchUser1
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                console.log(data);
            }
        });
    }
}
