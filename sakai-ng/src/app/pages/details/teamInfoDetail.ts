import { Component, ElementRef, ViewChild } from '@angular/core';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { Badge } from 'primeng/badge';
import { Skeleton } from 'primeng/skeleton';
import { CurrencyPipe, DatePipe, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MultiSelect } from 'primeng/multiselect';
import { ProgressBar } from 'primeng/progressbar';
import { Select } from 'primeng/select';
import { Slider } from 'primeng/slider';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Customer, Representative } from '../service/customer.service';

@Component({
    selector: 'app-team-info-detail',
    standalone: true,
    imports: [
        TabList,
        Tabs,
        Tab,
        Badge,
        Skeleton,
        NgIf,
        FormsModule,
        ButtonDirective,
        CurrencyPipe,
        DatePipe,
        IconField,
        InputIcon,
        InputText,
        MultiSelect,
        ProgressBar,
        Select,
        Slider,
        TableModule,
        Tag
    ],
    template: `
        <div class="flex flex-col items-center h-full w-full">
            <div class="card w-full flex flex-col">
                <div class="flex gap-4">
                    <img class="rounded" style="width: 7rem; height: 7rem; margin-left: 0.4rem;"
                         src="https://tvax4.sinaimg.cn/large/008pCFvqgy1hxx5523desj30bz0bz45a.jpg" alt="Avatar" />
                    <div class="flex flex-col gap-2">
                        <span class="font-semibold text-2xl">Team Name</span>
                        <span class="text-sx">Team Description</span>
                        <div style="padding-top: 0.6rem;"></div>
                        <div class="flex gap-2">
                            <div class="flex gap-1 items-center">
                                <svg viewBox="0 0 16 16" version="1.1" aria-hidden="true" class="pi-fw">
                                    <path
                                        d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z"></path>
                                </svg>
                                <span class="text-sm">Shanghai</span>
                            </div>
                            <div style="padding-left: 0.5rem;"></div>
                            <div class="flex items-center gap-1">
                                <i class="pi pi-fw pi-envelope" title="邮箱"></i>
                                <span class="text-base text-gray-400">contact&#64;example.com</span>
                            </div>
                            <div style="padding-left: 0.5rem;"></div>
                            <div class="flex gap-1 items-center">
                                <svg t="1738759745007" class="icon" viewBox="0 0 1194 1024" version="1.1"
                                     xmlns="http://www.w3.org/2000/svg" p-id="1459" width="16" height="16">
                                    <path
                                        d="M728.064 535.296a35.498667 35.498667 0 1 1-70.912 0 35.498667 35.498667 0 0 1 70.912 0M974.08 535.296a35.498667 35.498667 0 1 1-70.997333 0 35.498667 35.498667 0 0 1 70.997333 0"
                                        fill="#2c2c2c" p-id="1460"></path>
                                    <path
                                        d="M902.144 930.133333l-6.656 1.450667a594.176 594.176 0 0 1-18.602667 3.669333c-26.453333 4.778667-44.629333 6.826667-64 6.144-167.850667-5.546667-298.666667-87.893333-351.061333-218.709333a446.464 446.464 0 0 1-6.826667-19.114667l-1.962666-6.058666a199.68 199.68 0 0 1-3.84-13.653334 338.858667 338.858667 0 0 1-9.216-75.690666c0-171.008 157.013333-305.92 354.304-314.709334l8.874666-0.682666c7.850667-0.597333 12.970667-0.853333 18.773334-0.853334H836.693333l9.301334 0.170667c188.16 14.677333 340.394667 156.672 340.394666 323.925333 0 78.336-38.826667 155.733333-109.653333 222.293334a303.530667 303.530667 0 0 1-7.082667 6.4l9.984 71.082666a49.152 49.152 0 0 1-69.12 58.453334l-98.816-46.421334a582.485333 582.485333 0 0 1-9.472 2.304z m220.16-314.026666c0-131.754667-124.586667-247.978667-279.125333-260.096H821.930667c-3.754667 0-7.68 0.085333-13.994667 0.597333l-10.666667 0.768C631.466667 364.8 503.978667 474.453333 503.978667 608.256c0 18.773333 2.730667 40.874667 7.509333 60.842667 0.597333 2.474667 1.450667 5.632 2.56 9.216l1.706667 4.949333c2.133333 6.570667 4.266667 12.629333 5.632 15.957333 42.325333 105.728 149.930667 173.397333 293.717333 178.176 13.738667 0.512 28.16-1.109333 50.346667-5.12a531.626667 531.626667 0 0 0 16.64-3.242666l5.632-1.28c4.693333-1.109333 8.448-1.962667 19.370666-4.778667a32 32 0 0 1 21.418667 2.133333l85.248 40.106667-9.984-69.290667a32 32 0 0 1 13.909333-31.232c1.194667-0.853333 8.618667-6.912 15.189334-13.056 58.709333-55.210667 89.429333-116.394667 89.429333-175.616z m-1109.333333-237.909334C12.970667 171.52 206.677333 5.376 442.709333 5.376c208.384 0 394.24 130.304 431.872 306.090667 1.28 5.973333 1.28 11.264 0.512 16.896a32 32 0 0 1-63.658666-5.973334C779.178667 179.2 621.482667 69.376 442.709333 69.376 240.042667 69.376 76.970667 209.152 76.970667 378.282667c0 89.941333 46.165333 171.52 136.021333 237.568a32 32 0 0 1 11.434667 35.84l-23.296 69.973333 104.96-48.896a32 32 0 0 1 22.442666-1.706667l5.461334 1.706667c54.357333 11.093333 76.288 14.506667 108.714666 14.506667a200.789333 200.789333 0 0 0 32.256-4.010667c-0.512 0.170667-1.536 0.512-2.730666 1.536a33.109333 33.109333 0 0 1 39.253333 1.109333 32 32 0 0 1 5.376 44.970667c-11.776 14.848-47.36 20.309333-74.24 20.309333-37.12 0-62.037333-3.584-119.893333-15.530666L198.570667 793.6a49.493333 49.493333 0 0 1-68.949334-59.733333l26.88-80.64C62.976 577.706667 12.970667 482.986667 12.970667 378.197333z"
                                        fill="#2c2c2c" p-id="1461"></path>
                                    <path
                                        d="M344.576 254.378667a44.373333 44.373333 0 1 1-88.746667 0.085333 44.373333 44.373333 0 0 1 88.746667 0M636.586667 254.378667a44.373333 44.373333 0 1 1-88.746667 0.085333 44.373333 44.373333 0 0 1 88.746667 0"
                                        fill="#2c2c2c" p-id="1462"></path>
                                </svg>
                                <span class="text-base text-gray-400">123</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="padding-top: 2rem;"></div>
                <p-tabs [(value)]="slelectedTab">
                    <p-tablist>
                        <p-tab [value]="0">概览</p-tab>
                        <p-tab [value]="1" class="flex items-center">
                            成员
                            <p-badge value="2"
                                     [style]="{ 'background-color': 'var(--surface-ground)', 'color': 'var(--primary-color)' }" />
                        </p-tab>
                        <p-tab [value]="2">故事线</p-tab>
                        <p-tab [value]="3">剧本</p-tab>
                        <p-tab [value]="4">分镜表</p-tab>
                        <p-tab [value]="5">人才需求</p-tab>
                        <p-tab [value]="6">物品需求</p-tab>
                    </p-tablist>
                </p-tabs>
                <div style="padding-top: 2rem;"></div>
                <div class="flex flex-col w-full items-center">
                    <div class="flex flex-col gap-4 w-full" *ngIf="slelectedTab === 0">
                        <div class="flex gap-4">
                            <div class="rounded-border border border-surface p-6 w-4/12">
                                <span class="font-semibold text-lg">故事线</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full" style="width: 50%"></div>
                                            </div>
                                            <span class="text-orange-500 ml-4 font-medium">%50</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 100%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%100</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（未完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（已完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div class="rounded-border border border-surface p-6 w-4/12">
                                <span class="font-semibold text-lg">分镜表</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full" style="width: 50%"></div>
                                            </div>
                                            <span class="text-orange-500 ml-4 font-medium">%50</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 100%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%100</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（未完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（已完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div class="rounded-border border border-surface p-6 w-4/12">
                                <span class="font-semibold text-lg">剧本</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full" style="width: 50%"></div>
                                            </div>
                                            <span class="text-orange-500 ml-4 font-medium">%50</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 100%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%100</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（未完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">需要我编写的（已完成）</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 40%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">%40</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                        <div class="rounded-border border border-surface p-6 w-full">
                            <span class="font-semibold text-lg">团队介绍</span>
                            <div style="padding-top: 1rem;"></div>
                            <div [innerHTML]="teamIntro"></div>
                        </div>
                    </div>

                    <div *ngIf="slelectedTab === 1" class="w-full">
                        <p-table
                            #dt1
                            [value]="customers1"
                            dataKey="id"
                            [rows]="10"
                            [loading]="loading"
                            [rowHover]="true"
                            [showGridlines]="true"
                            [paginator]="true"
                            [globalFilterFields]="['name', 'country.name', 'representative.name', 'status']"
                            responsiveLayout="scroll"
                        >
                            <ng-template #caption>
                                <div style="padding-top: 2px;"></div>
                                <div class="flex justify-between items-center flex-column sm:flex-row">
                                    <button pButton label="添加成员" class="p-button-outlined mb-2" icon="pi pi-plus"
                                            (click)="clear(dt1)"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <button pButton label="清空搜索框" class="p-button-outlined mb-2"
                                            icon="pi pi-filter-slash"
                                            (click)="clear(dt1)"></button>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)"
                                               placeholder="请输入姓名或职务" />
                                    </p-iconfield>
                                </div>
                            </ng-template>
                            <ng-template #header>
                                <tr>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            UID
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            用户名
                                        </div>
                                    </th>
                                    <th style="min-width: 8em">
                                        <div class="flex justify-between items-center">
                                            姓名
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem" *ngIf="isAMemberOfTeam">
                                        <div class="flex justify-between items-center">
                                            电话号码
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem" *ngIf="isAMemberOfTeam">
                                        <div class="flex justify-between items-center">
                                            微信号
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem">
                                        <div class="flex justify-between items-center">
                                            职务
                                        </div>
                                    </th>
                                    <th style="min-width: 4rem">
                                        <div class="flex justify-between items-center">
                                            是否实名认证
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-customer>
                                <tr>
                                    <td>
                                        {{ customer.name }}
                                    </td>
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <img
                                                src="https://primefaces.org/cdn/primeng/images/demo/flag/flag_placeholder.png"
                                                [class]="'flag flag-' + customer.country.code" width="30" />
                                            <span>{{ customer.country.name }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <img [alt]="customer.representative.name"
                                                 src="https://primefaces.org/cdn/primeng/images/demo/avatar/{{ customer.representative.image }}"
                                                 width="32" style="vertical-align: middle" />
                                            <span class="image-text">{{ customer.representative.name }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {{ customer.date | date: 'MM/dd/yyyy' }}
                                    </td>
                                    <td>
                                        {{ customer.balance | currency: 'USD' : 'symbol' }}
                                    </td>
                                    <td>
                                        <p-tag [value]="customer.status.toLowerCase()"
                                               styleClass="dark:!bg-surface-900" />
                                    </td>
                                    <td>
                                        <p-progressbar [value]="customer.activity" [showValue]="false"
                                                       [style]="{ height: '0.5rem' }" />
                                    </td>
                                    <td class="text-center">
                                        <p-tag [value]="customer.status.toLowerCase()"
                                               styleClass="dark:!bg-surface-900" />
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">No customers found.</td>
                                </tr>
                            </ng-template>
                            <ng-template #loadingbody>
                                <tr>
                                    <td colspan="8">Loading customers data. Please wait.</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>

                    <div *ngIf="slelectedTab === 5" class="w-full">
                        <p-table
                            #dt1
                            [value]="customers1"
                            dataKey="id"
                            [rows]="10"
                            [loading]="loading"
                            [rowHover]="true"
                            [showGridlines]="true"
                            [paginator]="true"
                            [globalFilterFields]="['name', 'country.name', 'representative.name', 'status']"
                            responsiveLayout="scroll"
                        >
                            <ng-template #caption>
                                <div style="padding-top: 2px;"></div>
                                <div class="flex justify-between items-center flex-column sm:flex-row">
                                    <button pButton label="添加成员" class="p-button-outlined mb-2" icon="pi pi-plus"
                                            (click)="clear(dt1)"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <button pButton label="清空搜索框" class="p-button-outlined mb-2"
                                            icon="pi pi-filter-slash"
                                            (click)="clear(dt1)"></button>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)"
                                               placeholder="请输入姓名或职务" />
                                    </p-iconfield>
                                </div>
                            </ng-template>
                            <ng-template #header>
                                <tr>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            UID
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            用户名
                                        </div>
                                    </th>
                                    <th style="min-width: 8em">
                                        <div class="flex justify-between items-center">
                                            姓名
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem" *ngIf="isAMemberOfTeam">
                                        <div class="flex justify-between items-center">
                                            电话号码
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem" *ngIf="isAMemberOfTeam">
                                        <div class="flex justify-between items-center">
                                            微信号
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem">
                                        <div class="flex justify-between items-center">
                                            职务
                                        </div>
                                    </th>
                                    <th style="min-width: 4rem">
                                        <div class="flex justify-between items-center">
                                            是否实名认证
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-customer>
                                <tr>
                                    <td>
                                        {{ customer.name }}
                                    </td>
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <img
                                                src="https://primefaces.org/cdn/primeng/images/demo/flag/flag_placeholder.png"
                                                [class]="'flag flag-' + customer.country.code" width="30" />
                                            <span>{{ customer.country.name }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="flex items-center gap-2">
                                            <img [alt]="customer.representative.name"
                                                 src="https://primefaces.org/cdn/primeng/images/demo/avatar/{{ customer.representative.image }}"
                                                 width="32" style="vertical-align: middle" />
                                            <span class="image-text">{{ customer.representative.name }}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {{ customer.date | date: 'MM/dd/yyyy' }}
                                    </td>
                                    <td>
                                        {{ customer.balance | currency: 'USD' : 'symbol' }}
                                    </td>
                                    <td>
                                        <p-tag [value]="customer.status.toLowerCase()"
                                               styleClass="dark:!bg-surface-900" />
                                    </td>
                                    <td>
                                        <p-progressbar [value]="customer.activity" [showValue]="false"
                                                       [style]="{ height: '0.5rem' }" />
                                    </td>
                                    <td class="text-center">
                                        <p-tag [value]="customer.status.toLowerCase()"
                                               styleClass="dark:!bg-surface-900" />
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">No customers found.</td>
                                </tr>
                            </ng-template>
                            <ng-template #loadingbody>
                                <tr>
                                    <td colspan="8">Loading customers data. Please wait.</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>
                </div>

                <div *ngIf="slelectedTab === 6" class="w-full">
                    <p-table
                        #dt1
                        [value]="customers1"
                        dataKey="id"
                        [rows]="10"
                        [loading]="loading"
                        [rowHover]="true"
                        [showGridlines]="true"
                        [paginator]="true"
                        [globalFilterFields]="['name', 'country.name', 'representative.name', 'status']"
                        responsiveLayout="scroll"
                    >
                        <ng-template #caption>
                            <div style="padding-top: 2px;"></div>
                            <div class="flex justify-between items-center flex-column sm:flex-row">
                                <button pButton label="添加成员" class="p-button-outlined mb-2" icon="pi pi-plus"
                                        (click)="clear(dt1)"></button>
                                <div style="padding-left: 0.5rem;"></div>
                                <button pButton label="清空搜索框" class="p-button-outlined mb-2"
                                        icon="pi pi-filter-slash"
                                        (click)="clear(dt1)"></button>
                                <p-iconfield iconPosition="left" class="ml-auto">
                                    <p-inputicon>
                                        <i class="pi pi-search"></i>
                                    </p-inputicon>
                                    <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)"
                                           placeholder="请输入姓名或职务" />
                                </p-iconfield>
                            </div>
                        </ng-template>
                        <ng-template #header>
                            <tr>
                                <th style="min-width: 6rem">
                                    <div class="flex justify-between items-center">
                                        UID
                                    </div>
                                </th>
                                <th style="min-width: 6rem">
                                    <div class="flex justify-between items-center">
                                        用户名
                                    </div>
                                </th>
                                <th style="min-width: 8em">
                                    <div class="flex justify-between items-center">
                                        姓名
                                    </div>
                                </th>
                                <th style="min-width: 10rem" *ngIf="isAMemberOfTeam">
                                    <div class="flex justify-between items-center">
                                        电话号码
                                    </div>
                                </th>
                                <th style="min-width: 8rem" *ngIf="isAMemberOfTeam">
                                    <div class="flex justify-between items-center">
                                        微信号
                                    </div>
                                </th>
                                <th style="min-width: 8rem">
                                    <div class="flex justify-between items-center">
                                        职务
                                    </div>
                                </th>
                                <th style="min-width: 4rem">
                                    <div class="flex justify-between items-center">
                                        是否实名认证
                                    </div>
                                </th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-customer>
                            <tr>
                                <td>
                                    {{ customer.name }}
                                </td>
                                <td>
                                    <div class="flex items-center gap-2">
                                        <img
                                            src="https://primefaces.org/cdn/primeng/images/demo/flag/flag_placeholder.png"
                                            [class]="'flag flag-' + customer.country.code" width="30" />
                                        <span>{{ customer.country.name }}</span>
                                    </div>
                                </td>
                                <td>
                                    <div class="flex items-center gap-2">
                                        <img [alt]="customer.representative.name"
                                             src="https://primefaces.org/cdn/primeng/images/demo/avatar/{{ customer.representative.image }}"
                                             width="32" style="vertical-align: middle" />
                                        <span class="image-text">{{ customer.representative.name }}</span>
                                    </div>
                                </td>
                                <td>
                                    {{ customer.date | date: 'MM/dd/yyyy' }}
                                </td>
                                <td>
                                    {{ customer.balance | currency: 'USD' : 'symbol' }}
                                </td>
                                <td>
                                    <p-tag [value]="customer.status.toLowerCase()"
                                           styleClass="dark:!bg-surface-900" />
                                </td>
                                <td>
                                    <p-progressbar [value]="customer.activity" [showValue]="false"
                                                   [style]="{ height: '0.5rem' }" />
                                </td>
                                <td class="text-center">
                                    <p-tag [value]="customer.status.toLowerCase()"
                                           styleClass="dark:!bg-surface-900" />
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template #emptymessage>
                            <tr>
                                <td colspan="8">No customers found.</td>
                            </tr>
                        </ng-template>
                        <ng-template #loadingbody>
                            <tr>
                                <td colspan="8">Loading customers data. Please wait.</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class teamInfoDetail {

    @ViewChild('filter') filter!: ElementRef;

    teamIntro: string = '';

    slelectedTab = 0;

    customers1: Customer[] = [];
    representatives: Representative[] = [];
    statuses: any[] = [];
    activityValues: number[] = [0, 100];
    loading: boolean = false;
    isAMemberOfTeam: boolean = true;

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(table: Table, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }
}
