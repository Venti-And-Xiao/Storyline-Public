import { Component, OnDestroy, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { RouterLink } from '@angular/router';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Title } from '@angular/platform-browser';
import { ApplicationList } from './applicationList';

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
                <p-selectbutton [(ngModel)]="applications.selected" optionLabel="label" optionValue="value"
                                [options]="applications.options"
                                (onChange)="applications.load()" [allowEmpty]="false">
                </p-selectbutton>

                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" #search (input)="applications.filter(search.value)" style="width: 18rem"
                           placeholder="请输入剧组名或负责人" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="applications.results" layout="list" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.avatar }}"
                                         [alt]="item.teamname" />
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
export class TeamQualifications implements OnInit, OnDestroy {
    readonly applications: ApplicationList;

    constructor(service: MessageService, private titleService: Title) {
        this.applications = new ApplicationList('/api/judgingTeam/list', service);
    }

    ngOnInit() {
        this.titleService.setTitle('剧组申请列表 | Storyline');
        this.applications.load();
    }

    ngOnDestroy() {
        this.applications.cancel();
    }
}
