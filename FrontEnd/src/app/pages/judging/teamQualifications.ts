import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { RouterLink } from '@angular/router';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-teamQualifications-list',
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
        ToastModule
    ],
    template: `
        <p-toast />
        <div class="card">
            <div class="font-semibold text-xl mb-4">团队申请列表</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOptions"
                                [options]="TheOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>

                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" style="width: 18rem"
                           placeholder="请输入剧组名或负责人" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="teamQualifications" [layout]="layout" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.avatar }}"
                                         [alt]="item.name" />
                                </div>
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <div class="text-lg font-medium mt-2">{{ item.teamname }}</div>
                                            <span class="font-medium text-surface-500 dark:text-surface-400 text-sm"><br>剧组负责人：{{ item.theCreatorsOfTeam || '暂无负责人' }}</span>
                                        </div>
                                    </div>
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row justify-start">
                                        <div class="font-medium text-surface-500 dark:text-surface-400 text-sm">&nbsp;&nbsp;&nbsp;&nbsp;剧组介绍：{{ item.teamDescription }}</div>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      [routerLink]="['/judging/teamJudging']"
                                                      [queryParams]="{ApplicationId: item.ApplicationId}"></p-button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>

                <ng-template #emptymessage>
                    <div class="flex flex-col items-center justify-center gap-4">
                        <span class="text-lg font-medium">空空如也</span>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `,
    providers: [MessageService]
})
export class TeamQualifications implements OnInit{
    TheOptions = [
        { label: '未处理', value: 'untreated' },
        { label: '已处理', value: 'treated' },
        { label: '全部', value: 'all' }
    ];
    selectedOptions = 'untreated';
    teamQualifications = [];

    originalQualifications = [];
    QualificationsName: string = '';
    QualificationsDescription: string | undefined = '';
    Cover: string | undefined = '';
    layout: 'list' | 'grid' = 'list';

    constructor(private service: MessageService, private titleService: Title) {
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

    showUntreatedQualifications() {
        fetch(ApiService.getApiUrl() + '/api/judgingTeam/list?type=untreated', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Cookies': document.cookie
            },
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            this.teamQualifications = data.data;
            this.originalQualifications = data.data;  // 更新 originalQualifications
            console.log(this.teamQualifications);
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }

    showTreatedQualifications() {
        fetch(ApiService.getApiUrl() + '/api/judgingTeam/list?type=treated', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Cookies': document.cookie
            },
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            this.teamQualifications = data.data;
            this.originalQualifications = data.data;  // 更新 originalQualifications
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }

    showAllQualifications() {
        fetch(ApiService.getApiUrl() + '/api/judgingTeam/list?type=all', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Cookies': document.cookie
            },
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            this.teamQualifications = data.data;
            this.originalQualifications = data.data;  // 更新 originalQualifications
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        console.log('Cookies:', document.cookie);
        fetch(ApiService.getApiUrl() + '/api/judgingTeam/list?type=untreated', {
            headers: {
                'Accept': 'application/json',
                'Cookies': document.cookie
            },
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => { throw new Error(text) });
            }
            return response.json();
        })
        .then(data => {
            this.teamQualifications = data.data;
            this.originalQualifications = data.data;
            console.log(this.teamQualifications);
        })
        .catch(error => {
            console.error('Error:', error);
        });

        this.titleService.setTitle('故事线列表 | Storyline');
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value.toLowerCase();
        if (keyword === '') {
            this.teamQualifications = this.originalQualifications;
        } else {
            this.teamQualifications = this.originalQualifications.filter((item: any) =>
                item.teamname.toLowerCase().includes(keyword) ||
                item.theCreatorsOfTeam.toLowerCase().includes(keyword)
            );
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
        switch (selectedOption) {
            case 'untreated':
                this.showUntreatedQualifications();
                this.selectedOptions = 'untreated';
                break;
            case 'treated':
                this.showTreatedQualifications();
                this.selectedOptions = 'treated';
                break;
            case 'all':
                this.showAllQualifications();
                this.selectedOptions = 'all';
                break;
        }
    }

}
