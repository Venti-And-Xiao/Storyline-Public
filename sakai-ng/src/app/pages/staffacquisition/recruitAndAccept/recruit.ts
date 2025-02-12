import { Tab, TabList, Tabs } from 'primeng/tabs';
import { Badge } from 'primeng/badge';
import { CurrencyPipe, DatePipe, NgClass, NgForOf, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { ProgressBar } from 'primeng/progressbar';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DataView } from 'primeng/dataview';
import { ActivatedRoute, RouterLink,RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { Component, OnInit,AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Customer, Representative } from '../../service/customer.service';
import { TalentsDemand} from '../../service/talentsdemand.service'


@Component({
    selector: 'app-recruit',
    standalone: true,
    imports: [
        TabList,
        Tabs,
        Tab,
        Badge,
        NgIf,
        FormsModule,
        ButtonDirective,
        CurrencyPipe,
        DatePipe,
        IconField,
        InputIcon,
        InputText,
        ProgressBar,
        TableModule,
        Tag,
        Button,
        DataView,
        NgForOf,
        RouterLink,
        CommonModule,
        RouterModule,
        NgClass,
    ],
    template: `<div class="card">
                    <div class="w-full">
                        <p-table
                            #dt1
                            [value]="talentsdemand2"
                            dataKey="id"
                            [rows]="10"
                            [loading]="loading"
                            [rowHover]="true"
                            [showGridlines]="true"
                            [paginator]="true"
                            [globalFilterFields]="['position']"
                            responsiveLayout="scroll"
                        >
                            <ng-template #caption>
                                <div style="padding-top: 2px;"></div>
                                <div class="flex justify-between items-center flex-column sm:flex-row">
                                    <button pButton label="添加成员" class="p-button-outlined mb-2" icon="pi pi-plus"
                                            (click)="clear(dt1)"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <button pButton label="清空搜索框" class="p-button-outlined mb-2" icon="pi pi-plus"
                                            (click)="clear(dt1)"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)"
                                               placeholder="请输入职位" />
                                    </p-iconfield>
                                </div>
                            </ng-template>
                            <ng-template #header>
                                <tr>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            招募职位
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            需要人数
                                        </div>
                                    </th>
                                    <th style="min-width: 6em">
                                        <div class="flex justify-between items-center">
                                            薪资
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            薪资计算方式
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem">
                                        <div class="flex justify-between items-center">
                                            需求
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-talentsdemand2>
                                <tr>
                                    <td>
                                        {{ talentsdemand2.position }}
                                    </td>
                                    <td>
                                        {{ talentsdemand2.SurplusNumber }}
                                    </td>
                                    <td>
                                        {{ talentsdemand2.salary }}
                                    </td>
                                    <td>
                                        {{ talentsdemand2.MeansOfPayments }}
                                    </td>
                                    <td>
                                        {{ talentsdemand2.RequirementDescription }}
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">No demand found.</td>
                                </tr>
                            </ng-template>
                            <ng-template #loadingbody>
                                <tr>
                                    <td colspan="8">Loading demand data. Please wait.</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>
                </div>
            `
    })
export class AppRecruit implements OnInit{
    @ViewChild('filter') filter!: ElementRef;

    teamIntro: string = '';
    teamId: string = '';

    selectedTab = 1;

    customers1: Customer[] = [];
    talentsdemand2: TalentsDemand[] = [];
    representatives: Representative[] = [];
    statuses: any[] = [];
    activityValues: number[] = [0, 100];
    loading: boolean = false;
    isAMemberOfTeam: boolean = true;
    layout: 'list' | 'grid' = 'list';

    scripts = [];
    storylines = [];
    storyboards = [];
    data = {
        'isInTeam': false,
        'memberCount': 0,
        'permission': '游客',
        'scriptCountAll': 0,
        'scriptCountDoing': 0,
        'scriptCountDone': 0,
        'scriptCountTrash': 0,
        'storyboardCountAll': 0,
        'storyboardCountDoing': 0,
        'storyboardCountDone': 0,
        'storyboardCountTrash': 0,
        'storylineCountAll': 0,
        'storylineCountDoing': 0,
        'storylineCountDone': 0,
        'storylineCountTrash': 0,
    };

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    onTabChange($event: MouseEvent) {
            fetch('http://127.0.0.1:5000/api/team/talentsdemand2', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.talentsdemand2 = data.data;
                    console.log(this.talentsdemand2[0]);
                }
            });
        
    }

    // todo: 最开始时候要加载概况数据

    ngOnInit() {
        fetch('http://127.0.0.1:5000/api/team/talentsdemand2', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.talentsdemand2 = data.data;
                console.log(this.talentsdemand2[0]);
            }
        });
    }
}