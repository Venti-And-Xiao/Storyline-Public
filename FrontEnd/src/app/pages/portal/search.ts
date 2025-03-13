import { Component, OnInit, WritableSignal } from '@angular/core';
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
import { MessageService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { Title } from '@angular/platform-browser';
import { NgIf } from '@angular/common';

interface expandedRows {
    [key: string]: boolean;
}

@Component({
    selector: 'app-search',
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
        CommonModule,
        ButtonModule,
        RatingModule,
        RippleModule,
        IconFieldModule,
        MessageModule,
        ToastModule,
        NgIf
    ],
    template: `
        <p-toast />
        <div class="card flex items-center w-ful gap-4">
            <p-select [options]="userOptions" [(ngModel)]="selectedItem" placeholder=""
                      (onChange)="changeInputPlaceHolder($event)"></p-select>
            <input pInputText type="text" placeholder="搜索用户" class="p-inputtext p-component p-filled w-fit"
                   [(ngModel)]="searchUser1" style="width: 30rem;" id="searchUser1">
            <p-button label="搜索" icon="pi pi-search" (onClick)="searchUserGo($event)"></p-button>
        </div>
        <div class="card flex flex-col gap-4" id="resTable" style="display: none;">
            <div class="font-semibold text-xl">搜索结果</div>
            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true" *ngIf="selectedItem === 'user'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                    <ng-template pTemplate="body" let-user>
                        <tr>
                            <td>{{ user.uid }}</td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <img src="{{ user.avatar }}" alt="avatar"
                                         style="width: 2rem; height: 2rem; border-radius: 50%;">
                                    <span>{{ user.username }}</span>
                                </div>
                            </td>
                            <td>
                                <p-button label="查看" icon="pi pi-eye"
                                          class="p-button-rounded p-button-success" (click)="viewUser(user)"></p-button>
                            </td>
                        </tr>
                    </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true"  *ngIf="selectedItem === 'crew'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-crew>
                    <tr>
                        <td>{{ crew.teamId }}</td>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ crew.teamAvatar }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ crew.teamName }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                      class="p-button-rounded p-button-success" (click)="viewTeam(crew)"></p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>

            </p-table>
        </div>
    `,
    providers: [MessageService]
})

export class Search implements OnInit {

    searchUser1: any;
    message: string = '';
    userOptions = [
        { label: '用户', value: 'user' },
        { label: '剧组', value:'crew' },
        { label: '灵感', value:'inspiration' },
        { label: '故事线', value:'storyline' },
        { label: '剧本', value:'script' },
        { label: '分镜', value:'storyboard' },
        { label: '物品', value:'goods' }
    ];
    selectedItem: any = 'user';
    msgWindow: boolean | WritableSignal<boolean> = false;
    userResult: any[] = [];
    columns = [{ header: 'UID' }, { header: '用户名' }, { header: '操作' }];

    constructor(private service: MessageService, private titleService: Title) {
    }

    ngOnInit() {
        this.titleService.setTitle('搜索 - Storyline');
    }

    changeInputPlaceHolder(event: any) {
        if (event.value === 'user') {
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索用户';
            this.selectedItem = 'user';
            this.userResult = [];
        } else if(event.value === 'crew'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索剧组';
            this.selectedItem = 'crew';
            this.userResult = [];
        } else if(event.value === 'inspiration'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索灵感';
        } else if(event.value === 'storyline'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索故事线';
        } else if(event.value === 'script'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索剧本';
        } else if(event.value === 'storyboard'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索分镜';
        } else if(event.value === 'goods'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索物品';
        }
    }

    showInfoViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'info', summary: summary, detail: detail });
    }

    showWarnViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'warn', summary: summary, detail: detail });
    }

    showErrorViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'error', summary: summary, detail: detail });
    }

    showSuccessViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'success', summary: summary, detail: detail });
    }

    searchUserGo(event: any) {
        if (this.selectedItem === 'user') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch('http://127.0.0.1:5000/api/user/SearchUser', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    },
                    body: JSON.stringify({
                        keyword: this.searchUser1
                    })
                }).then(response => response.json()).then(data => {
                    console.log(data);
                    if (data.status === 'success') {
                        this.userResult = data.result;
                    }
                    this.columns = [
                        { header: 'UID' },
                        { header: '用户名' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        } else if (this.selectedItem === 'crew') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            //.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch('http://127.0.0.1:5000/api/teams/search', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    },
                    body: JSON.stringify({
                        keyword: this.searchUser1
                    })
                }).then(response => response.json()).then(data => {
                    console.log('后端返回的数据:', data);
                    if (data.status === 'success') {
                        this.userResult = data.result;
                    }
                    this.columns = [
                        { header: 'Team ID' },
                        { header: '剧组名' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        } else if (this.selectedItem === 'inspiration') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            //.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch('http://127.0.0.1:5000/api/inspiration/search', {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    },
                    body: JSON.stringify({
                        keyword: this.searchUser1
                    })
                }).then(response => response.json()).then(data => {
                    console.log('后端返回的数据:', data);
                    if (data.status === 'success') {
                        this.userResult = data.result;
                    }
                    this.columns = [
                        { header: 'Team ID' },
                        { header: '剧组名' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        }
        console.log(this.selectedItem);
    }


    viewUser(user: any) {
        window.location.href = '/details/UsrDetail?userId=' + user.uid;
    }

    viewTeam(user: any) {

    }
}
