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
import { Tag } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { NgForOf, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { ApiService } from '../../layout/service/api.service';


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
        NgIf,
        Tag,
        NgForOf,
        Button,
        Dialog,
        FormsModule,
        RouterLink,
        InputText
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

            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true"  *ngIf="selectedItem === 'inspiration'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-inspiration>
                    <tr>
                        <td>{{ inspiration.topic }}</td>
                        <td>
                            <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                               *ngFor="let tag of inspiration.tags"></p-tag>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ inspiration.content }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                      class="p-button-rounded p-button-success" (click)="initViewInspirationWindow(inspiration)"></p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-dialog header="浏览灵感" [(visible)]="displayViewInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardName" class="p-d-block text-lg">标题</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationTopic" disabled>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationContent" disabled
                              [style]="{ height: '6vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardTags" class="p-d-block text-lg">标签</label>
                    <div class="flex gap-2">
                        <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                               *ngFor="let tag of editInspirationTags"></p-tag>
                    </div>
                </div>
            </div>
            </p-dialog>

            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true"  *ngIf="selectedItem === 'storyline'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-storyline>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ storyline.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ storyline.StorylineName }}</span>
                            </div>
                        </td>
                        <td>{{ storyline.StorylineDescription }}</td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                    class="p-button-rounded p-button-success" [routerLink]="['/functions/ViewStoryline']"
                                    [queryParams]="{storylineId: storyline.StorylineId, type: storyline.type, reference: '/dashboard/StorylineList'}">
                            </p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true"  *ngIf="selectedItem === 'script'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-script>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ script.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ script.ScriptName }}</span>
                            </div>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ script.Description }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                [routerLink]="['/functions/viewScript']"
                                [queryParams]="{ScriptId: script.ScriptId, type: script.type, reference: '/dashboard/ScriptList'}">
                            </p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="userResult" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [responsive]="true" [scrollable]="true"  *ngIf="selectedItem === 'storyboard'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of columns">
                            {{ col.header }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-storyboard>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ storyboard.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ storyboard.StoryboardName }}</span>
                            </div>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ storyboard.Description }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                [routerLink]="['/functions/ViewStoryboard']"
                                [queryParams]="{id: storyboard.id, type: storyboard.type, reference: '/dashboard/StoryboardList'}">
                            </p-button>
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

    editInspirationId: number = 0;
    editInspirationTags: any[] = [];
    editInspirationTopic: string = '';
    editInspirationContent: string = '';
    displayViewInspirationDialog: boolean = false;
    multiselectYourTags: { tagid: number, tag: string }[] = [];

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
            this.selectedItem = 'inspiration';
            this.userResult = [];
        } else if(event.value === 'storyline'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索故事线';
            this.selectedItem = 'storyline';
            this.userResult = [];
        } else if(event.value === 'script'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索剧本';
            this.selectedItem = 'script';
            this.userResult = [];
        } else if(event.value === 'storyboard'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索分镜';
            this.selectedItem = 'storyboard';
            this.userResult = [];
        } else if(event.value === 'goods'){
            // @ts-ignore
            document.getElementById('searchUser1').placeholder = '搜索物品';
            this.selectedItem = 'goods';
            this.userResult = [];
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
                fetch(ApiService.getApiUrl() + '/api/user/SearchUser', {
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
                fetch(ApiService.getApiUrl() + '/api/teams/search', {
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
                fetch(ApiService.getApiUrl() + '/api/user/inspiration/search', {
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
                        { header: '灵感名字' },
                        { header: '灵感标签' },
                        { header: '内容' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        } else if (this.selectedItem === 'storyline') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            //.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch(ApiService.getApiUrl() + '/api/storyline/search', {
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
                        { header: '故事线名称' },
                        { header: '内容' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        } else if (this.selectedItem === 'script') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            //.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch(ApiService.getApiUrl() + '/api/script/search', {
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
                        { header: '剧本名称' },
                        { header: '剧本内容' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        } else if (this.selectedItem === 'storyboard') {
            // @ts-ignore
            this.searchUser1 = document.getElementById('searchUser1').value;
            //.searchUser1 = document.getElementById('searchUser1').value;
            this.searchUser1 = this.searchUser1.trim();
            if (this.searchUser1 === '' || this.searchUser1 === null) {
                this.showWarnViaToast('提示', '请输入搜索关键字');
                console.log(this.searchUser1 === '');
                return;
            } else {
                fetch(ApiService.getApiUrl() + '/api/storyboard/search', {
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
                        { header: '分镜名称' },
                        { header: '分镜内容' },
                        { header: '操作' }
                    ];
                    // @ts-ignore
                    document.getElementById('resTable').style.display = 'block';
                });
            }
        }
    }


    viewUser(user: any) {
        window.location.href = '/details/UsrDetail?userId=' + user.uid;
    }

    viewTeam(crew: any) {
        window.location.href = '/details/teamDetails?teamid=' + crew.teamId;
    }

    initViewInspirationWindow(item: any) {
        this.listInspirationType();
        this.displayViewInspirationDialog = true;
        this.editInspirationId = item.textid;
        this.editInspirationTags = item.tags;
        this.editInspirationTopic = item.topic;
        this.editInspirationContent = item.content;
    }

    listInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.multiselectYourTags = data.data;
            } else {
                this.showErrorViaToast('获取标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('获取标签失败', error);
        });
    }

    viewStoryline(storyline: any) {
        window.location.href = '/functions/ViewStoryline?storylineId=4' + storyline.teamId;
    }
}
