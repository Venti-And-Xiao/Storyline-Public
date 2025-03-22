import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Dialog } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-teamlist',
    standalone: true,
    imports: [
        Button,
        SelectButton,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        RouterLink,
        IconField,
        InputIcon,
        InputText,
        Dialog,
        ToastModule
    ],
    template: `
        <p-toast />
        <p-dialog header="创建剧组" [(visible)]="displayDialog" [modal]="true" class="h-fit" [style]="{width: '30vw'}">
            <div class="flex flex-col gap-4">
                <label for="teamName">剧组名称（必填）</label>
                <input pInputText placeholder="剧组名称" class="w-3/5" [(ngModel)]="teamName" />
                <label for="teamIntro">剧组简介（必填）</label>
                <input pInputText placeholder="剧组简介" class="w-3/5" [(ngModel)]="teamDescription" />
                <p-button label="创建" icon="pi pi-check" (click)="createTeam()"></p-button>
            </div>
        </p-dialog>
        <div class="card">
            <div class="font-semibold text-xl mb-4">我参加的剧组</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="scriptOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建剧组" icon="pi pi-plus" (click)="displayDialog = true"
                          severity="primary"></p-button>
                <!--                <p-button label="加入剧组" icon="pi pi-plus" severity="info"></p-button>-->
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="输入剧组名/创建者名" />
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
                                            " severity="primary" styleClass="h-full"
                                                      [routerLink]="['/details/teamDetails']"
                                                      [queryParams]="{teamid: item.teamId}"></p-button>
                                            <p-button icon="pi pi-cog" styleClass="h-full"
                                                      severity="info" [routerLink]="['/teams/teamManagement']"
                                                      [queryParams]="{teamid: item.teamId}"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <span class="text-lg font-medium">诶？好像你没有找到你想要的剧组哦</span>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class TeamList implements OnInit {

    scriptOptions = [
        { label: '所有', value: 'all' },
        { label: '我加入的', value: 'joined' },
        { label: '我创建的', value: 'created' }
    ];
    selectedOption = 'all';
    teamList = [];
    originalTeamList = [];
    teamName: any;
    teamDescription: any;

    displayDialog: boolean = false;

    carouselResponsiveOptions: any[] = [
        {
            breakpoint: '1024px',
            numVisible: 3,
            numScroll: 3
        },
        {
            breakpoint: '768px',
            numVisible: 2,
            numScroll: 2
        },
        {
            breakpoint: '560px',
            numVisible: 1,
            numScroll: 1
        }
    ];
    layout: 'list' | 'grid' = 'list';

    constructor(private route: ActivatedRoute, private service: MessageService, private titleService: Title) {
    }

    showCreatedTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=created', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            console.error('Error:', error);
            this.showErrorViaToast('获取剧组失败', '获取剧组失败');
        });
    }

    showAllTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            this.showErrorViaToast('获取剧组失败', '获取剧组失败');
            console.error('Error:', error);
        });
    }

    showJoinedTeams() {
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=joined', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.teamList = data.teamList;
        }).catch((error) => {
            this.showErrorViaToast('获取剧组失败', '获取剧组失败');
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        this.titleService.setTitle('剧组列表 - Storyline');
        fetch(ApiService.getApiUrl() + '/api/teams/list?qt=all', {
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
            this.showErrorViaToast('获取剧组失败', '获取剧组失败');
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

    createTeam() {
        this.displayDialog = false;
        fetch(ApiService.getApiUrl() + '/api/teams/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamName: this.teamName,
                teamDescription: this.teamDescription
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('创建成功', '剧组创建成功');
                this.showAllTeams();
            } else {
                this.showErrorViaToast('创建失败', data.message);
                console.error('Error:', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('创建失败', '剧组创建失败');
            console.error('Error:', error);
        });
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
}
