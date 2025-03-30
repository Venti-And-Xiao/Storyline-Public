import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { marked } from 'marked';
// @ts-ignore
import { Base64 } from '../../../base64';
import { Button } from 'primeng/button';
import { DataView } from 'primeng/dataview';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../layout/service/api.service';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-user-info-detail',
    standalone: true,
    imports: [
        Button,
        DataView,
        IconField,
        InputIcon,
        InputText,
        NgForOf,
        SelectButton,
        FormsModule,
        NgClass,
        RouterLink,
        NgIf
    ],
    template: `
        <div class="card">
            <div [innerHTML]="introduce" style="font-family: Consolas, 'Microsoft YaHei UI';"></div>
        </div>
        <div class="card">
            <div class="font-semibold text-xl mb-4" *ngIf="yourId !== userId">Ta的剧组</div>
            <div class="font-semibold text-xl mb-4" *ngIf="yourId === userId">我的剧组</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="selectOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)"
                           placeholder="请输入剧组名/创建者名称">
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="teamList" [layout]="layout" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.teamAvatar }}"
                                         [alt]="item.teamName" />
                                </div>
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.teamCreator }}</span>
                                            <div class="text-lg font-medium mt-2">{{ item.teamName }}</div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      [routerLink]="['/details/teamDetails']"
                                                      [queryParams]="{teamid: item.teamId}"
                                                      [outlined]="true"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <div class="text-lg"> {{ name }} 没有创建或加入任何剧组</div>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `
})


export class UserInfoDetail implements OnInit {
    userId: string | null = null;

    avatar: string = 'https://tvax3.sinaimg.cn/large/008pCFvqgy1hxx54hnfiwj31jl1jldqf.jpg';
    name: string = '张三';
    role: string = '导演';
    QQ: string = '123456789';
    email: string = 'user@example.com';
    phone: string = '123456789';
    wechat: string = 'wechat123';
    username: string | undefined;
    sex: string = '未知';

    yourId: string | null = null;

    selectOptions = [
        { label: '所有', value: 'all' },
        { label: '我加入的', value: 'joined' },
        { label: '我创建的', value: 'created' }
    ];

    introduce: string | Promise<string> = '';

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
        });
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success' && data.username !== 'unknown') {
                this.yourId = data.uid.toString();
            } else if (data.username === 'unknown') {
                this.yourId = '-1';
            }
            if (this.userId !== this.yourId) {
                this.selectOptions = [
                    { label: '所有', value: 'all' },
                    { label: 'Ta加入的', value: 'joined' },
                    { label: 'Ta创建的', value: 'created' }
                ];
            } else {
                this.selectOptions = [
                    { label: '所有', value: 'all' },
                    { label: '我加入的', value: 'joined' },
                    { label: '我创建的', value: 'created' }
                ];
            }
        }).catch(error => {
            console.error('Error:', error);
        });
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.avatar = data.avatar;
            this.name = data.name;
            this.role = '导演';
            this.QQ = data.QQ;
            this.email = data.email;
            this.phone = data.phone;
            this.wechat = data.wechat;
            this.sex = data.sex;
            this.username = data.username;
            if (data.introduce) {
                this.introduce = parseMarkdown(Base64.decodeBase64(data.introduce));
            } else if (data.username === 'unknown' && data.name === 'unknown') {
                this.introduce = '<span class="text-lg">没有找到该用户</span>';
            } else {
                this.introduce = '<span class="text-lg">' + this.name + '没有填写个人介绍</span>';
            }
        }).catch(error => {
            console.error('Error:', error);
        });
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=all&uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
            this.originalTeamList = [...this.teamList];
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    selectedOption = 'all';
    teamList = [];
    originalTeamList = [];
    layout: 'list' | 'grid' = 'list';

    showCreatedTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=created&uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=all&uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showJoinedTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=joined&uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.teamList = this.originalTeamList;
        } else {
            this.teamList = this.originalTeamList.filter((item: any) => item.teamName.includes(keyword) || item.teamCreator.includes(keyword));
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
        switch (selectedOption) {
            case 'all':
                this.showAllTeams();
                this.selectedOption = 'all';
                break;
            case 'created':
                this.showCreatedTeams();
                this.selectedOption = 'created';
                break;
            case 'joined':
                this.showJoinedTeams();
                this.selectedOption = 'joined';
                break;
        }
        this.originalTeamList = [...this.teamList];
    }
}
