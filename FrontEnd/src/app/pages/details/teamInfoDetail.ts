import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { Badge } from 'primeng/badge';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DataView } from 'primeng/dataview';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TalentsDemand } from '../service/talentsdemand.service';
import { Menu } from 'primeng/menu';
import { Dialog } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Base64 } from '../../../base64';
import { marked } from 'marked';
import { timeout } from 'rxjs';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { User } from '../service/user.service';
import { ApiService } from '../../layout/service/api.service';
import { RequirementsForItems } from '../service/ItemsRequirement.service';
import { Checkbox, CheckboxChangeEvent } from 'primeng/checkbox';

@Component({
    selector: 'app-team-info-detail',
    standalone: true,
    imports: [
        TabList,
        Tabs,
        Tab,
        Badge,
        NgIf,
        FormsModule,
        ButtonDirective,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Button,
        DataView,
        NgForOf,
        RouterLink,
        NgClass,
        Menu,
        Dialog,
        ToastModule,
        SelectButton,
        Checkbox
    ],
    template: `
        <p-toast />
        <p-dialog header="用户信息" [(visible)]="showUserWindow" [responsive]="true" [style]="{ width: '360px' }"
                  [modal]="true">
            <div class="flex flex-col gap-4" style="margin-left: 0.8rem;">
                <div class="flex items-center gap-4">
                    <img class="rounded-full" src="{{ user.avatar }}" alt="Avatar"
                         style="width: 5rem; height: 5rem;" />
                    <div class="flex flex-col gap-4">
                        <span class="font-semibold text-xl">{{ user.name }}</span>
                        <span class="text-sm">{{ user.username }}</span>
                    </div>
                </div>
                <div class="flex gap-4 items-center">
                    <span class="text-sm">电话：</span>
                    <span class="text-sm">{{ user.phone }}</span>
                </div>
                <div class="flex gap-4 items-center">
                    <span class="text-sm">微信：</span>
                    <span class="text-sm">{{ user.wechat }}</span>
                </div>
                <div class="flex gap-4 items-center">
                    <span class="text-sm">邮箱：</span>
                    <span class="text-sm">{{ user.email }}</span>
                </div>
                <div class="flex gap-4 items-center">
                    <span class="text-sm">QQ：</span>
                    <span class="text-sm">&nbsp;{{ user.QQ }}</span>
                </div>
                <div class="flex gap-4 items-center">
                    <span class="text-sm">职务：</span>
                    <span class="text-sm"
                          *ngIf="!data.isAdminInTeam || data.uid === selectedUser">{{ user.role }}</span>
                    <select pInputText class="w-10/12" style="height: 2.5em !important;" [(ngModel)]="user.role"
                            *ngIf="data.isAdminInTeam && data.uid !== selectedUser">
                        <option *ngFor="let role of roles" [value]="role.value">{{ role.label }}</option>
                    </select>
                </div>
                <div class="flex gap-4" *ngIf="data.isAdminInTeam && data.uid !== selectedUser">
                    <button pButton type="button" label="保存" icon="pi pi-check" (click)="saveUser()" text></button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="提示" [(visible)]="displayConfirmation" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除该用户</span>
            </div>
            <ng-template #footer>
                <p-button label="No" icon="pi pi-times" (click)="closeConfirmationIfNo()" text
                          severity="secondary" />
                <p-button label="Yes" icon="pi pi-check"
                          (click)="closeConfirmationIfYes(selectedUser)"
                          severity="danger"
                          outlined />
            </ng-template>
        </p-dialog>

        <p-dialog header="添加成员" [(visible)]="addMemberWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '20vw'}">
            <div class="flex flex-col gap-4">
                <span>成员的用户名（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="memberName" />
                <span>职务（必填）</span>
                <select pInputText class="w-full" [(ngModel)]="memberPermisssion" (change)="onRoleChange($event)">
                    <option *ngFor="let role of roles" [value]="role.value">{{ role.label }}</option>
                </select>
                <span>职务描述（仅用于查看）</span>
                <textarea pInputText class="w-full displayTextarea" [(ngModel)]="memberDescription"
                          style="height: 10rem;"
                          disabled></textarea>
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" (onClick)="addMemberProcess()" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="addMemberWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <p-dialog header="添加故事线" [(visible)]="addStorylineWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '20vw'}">
            <div class="flex flex-col gap-4">
                <span>故事线的标题（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storylineTitle" />
                <span>故事线的描述（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storylineDescription" />
                <span>故事线封面</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storylineCover" />
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" (onClick)="addStorylineProcess()" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="addStorylineWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <p-dialog header="添加剧本" [(visible)]="addScriptWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '20vw'}">
            <div class="flex flex-col gap-4">
                <span>剧本的标题（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="scriptTitle" />
                <span>剧本的描述（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="scriptDescription" />
                <span>剧本封面</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="scriptCover" />
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" (onClick)="addScriptProcess()" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="addScriptWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <p-dialog header="添加分镜表" [(visible)]="addStoryboardWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '20vw'}">
            <div class="flex flex-col gap-4">
                <span>分镜表的标题（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storyboardTitle" />
                <span>分镜表的描述（必填）</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storyboardDescription" />
                <span>分镜表封面</span>
                <input pInputText type="text" class="w-full" [(ngModel)]="storyboardCover" />
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" (onClick)="addStoryboardProcess()" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="addStoryboardWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <div class=" flex flex-col items-center h-full w-full">
            <div class="card w-full flex flex-col">
                <div class="flex gap-4">
                    <img class="rounded" style="width: 7rem; height: 7rem; margin-left: 0.4rem;"
                         src="https://tvax4.sinaimg.cn/large/008pCFvqgy1hxx5523desj30bz0bz45a.jpg" alt="Avatar" />
                    <div class="flex flex-col gap-2">
                        <span class="font-semibold text-2xl">{{ data['teamName'] }}</span>
                        <span class="text-sx">{{ data['teamDescription'] }}</span>
                        <div style="padding-top: 0.6rem;"></div>
                        <div class="flex gap-2">
                            <div class="flex gap-1 items-center" *ngIf="data['location']">
                                <svg viewBox="0 0 16 16" version="1.1" aria-hidden="true" class="pi-fw">
                                    <path
                                        d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z"></path>
                                </svg>
                                <span class="text-sm">{{ data['location'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;" *ngIf="data['location']"></div>
                            <div class="flex items-center gap-1" *ngIf="data['theEmailOfTeam']">
                                <i class="pi pi-fw pi-envelope" title="邮箱"></i>
                                <span class="text-base text-gray-400">{{ data['theEmailOfTeam'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;" *ngIf="data['theEmailOfTeam']"></div>
                            <div class="flex gap-1 items-center" *ngIf="data['theWechatOfTeam']">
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
                                <span class="text-base text-gray-400">{{ data['theWechatOfTeam'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;" *ngIf="data['theWechatOfTeam']"></div>
                            <div class="flex gap-1 items-center" *ngIf="data['thePhoneOfTeam']">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24">
                                    <path fill="currentColor"
                                          d="M17 19h2V5h-2zM7 14q.425 0 .713-.288T8 13t-.288-.712T7 12t-.712.288T6 13t.288.713T7 14m0 3q.425 0 .713-.288T8 16t-.288-.712T7 15t-.712.288T6 16t.288.713T7 17m0-6h6q.425 0 .713-.288T14 10V8q0-.425-.288-.712T13 7H7q-.425 0-.712.288T6 8v2q0 .425.288.713T7 11m3 3q.425 0 .713-.288T11 13t-.288-.712T10 12t-.712.288T9 13t.288.713T10 14m0 3q.425 0 .713-.288T11 16t-.288-.712T10 15t-.712.288T9 16t.288.713T10 17m3-3q.425 0 .713-.288T14 13t-.288-.712T13 12t-.712.288T12 13t.288.713T13 14m0 3q.425 0 .713-.288T14 16t-.288-.712T13 15t-.712.288T12 16t.288.713T13 17m2 1V6H5v12zm2 3q-.575 0-1.012-.275T15.275 20H5q-.825 0-1.412-.587T3 18V6q0-.825.588-1.412T5 4h10.275q.275-.45.713-.725T17 3h2q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zM5 18V6z" />
                                </svg>
                                <span class="text-base text-gray-400">{{ data['thePhoneOfTeam'] }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="padding-top: 2rem;"></div>
                <p-tabs [(value)]="selectedTab" (click)="onTabChange($event)">
                    <p-tablist [class]="['flex', 'gap-2', 'items-center']">
                        <p-tab [value]="0">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M4 11q-.425 0-.712-.288T3 10V4q0-.425.288-.712T4 3h6q.425 0 .713.288T11 4v6q0 .425-.288.713T10 11zm1-6v4zm9 6q-.425 0-.712-.288T13 10V4q0-.425.288-.712T14 3h6q.425 0 .713.288T21 4v6q0 .425-.288.713T20 11zm1-6v4zM4 21q-.425 0-.712-.288T3 20v-6q0-.425.288-.712T4 13h6q.425 0 .713.288T11 14v6q0 .425-.288.713T10 21zm1-6v4zm12 6q-.425 0-.712-.288T16 20v-2h-2.025q-.425 0-.7-.288T13 17t.288-.712T14 16h2v-2.025q0-.425.288-.7T17 13t.713.288T18 14v2h2.025q.425 0 .7.288T21 17t-.288.713T20 18h-2v2.025q0 .425-.288.7T17 21M15 5v4h4V5zM5 5v4h4V5zm0 10v4h4v-4z" />
                            </svg>
                            概览
                        </p-tab>
                        <p-tab [value]="1" class="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M17 15q-1.05 0-1.775-.725T14.5 12.5t.725-1.775T17 10t1.775.725t.725 1.775t-.725 1.775T17 15m-5 5v-1.4q0-.6.313-1.112t.887-.738q.9-.375 1.863-.562T17 16t1.938.188t1.862.562q.575.225.888.738T22 18.6V20zm-2-8q-1.65 0-2.825-1.175T6 8t1.175-2.825T10 4t2.825 1.175T14 8t-1.175 2.825T10 12m-8 8v-2.8q0-.85.425-1.562T3.6 14.55q1.5-.75 3.113-1.15T10 13q.875 0 1.75.15t1.75.35l-.85.85l-.85.85q-.45-.125-.9-.162T10 15q-1.45 0-2.838.35t-2.662 1q-.25.125-.375.35T4 17.2v.8h6v2zm8-10q.825 0 1.413-.587T12 8t-.587-1.412T10 6t-1.412.588T8 8t.588 1.413T10 10" />
                            </svg>
                            成员
                            <p-badge value="{{ data['memberCount'] }}"
                                     [style]="{ 'background-color': 'var(--surface-ground)', 'color': 'var(--primary-color)' }" />
                        </p-tab>
                        <p-tab [value]="2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="m2.75 16.75l5.325-5.325q.575-.575 1.425-.575t1.425.575L13.5 14l1.675-1.9l-5.6-5.175L4.25 12.25q-.325.325-.75.325t-.75-.325t-.325-.75t.325-.75l5.4-5.4q.575-.575 1.362-.587T10.9 5.3l5.7 5.225l3.3-3.75q.275-.325.713-.325t.737.3q.275.275.288.663t-.263.687l-3.325 3.75l3.15 2.9q.35.3.35.75t-.325.775q-.3.3-.725.3t-.75-.275l-3.1-2.85l-1.75 1.95q-.575.65-1.425.688T12 15.5L9.5 13l-5.25 5.25q-.325.325-.75.325t-.75-.325t-.325-.75t.325-.75" />
                            </svg>
                            故事线
                        </p-tab>
                        <p-tab [value]="3">
                            <svg xmlns="http://www.w3.org/2000/svg" width="" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M6.75 22q-1.125 0-1.937-.763T4 19.35V5.4q0-.95.588-1.7t1.537-.95l7.5-1.475q.925-.2 1.65.4T16 3.225V15.15q0 .725-.45 1.288t-1.15.687L6.525 18.7q-.225.05-.375.238T6 19.35q0 .275.225.463T6.75 20H18V5q0-.425.288-.712T19 4t.713.288T20 5v15q0 .825-.587 1.413T18 22zM9 16.175l5-.975V3.25l-5 .975zm-2 .4V4.625l-.375.075q-.275.05-.45.238T6 5.4v11.425q.125-.05.263-.087t.262-.063zM6 4.7v12.125z" />
                            </svg>
                            剧本
                        </p-tab>
                        <p-tab [value]="4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h14q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zM5 8.325h14V5H5zm0 5.35h14v-3.35H5zM5 19h14v-3.325H5zM7 7.65q-.425 0-.712-.288T6 6.65t.288-.712T7 5.65t.713.288T8 6.65t-.288.713T7 7.65M7 13q-.425 0-.712-.288T6 12t.288-.712T7 11t.713.288T8 12t-.288.713T7 13m0 5.35q-.425 0-.712-.288T6 17.35t.288-.712T7 16.35t.713.288t.287.712t-.288.713T7 18.35" />
                            </svg>
                            分镜表
                        </p-tab>
                        <p-tab [value]="5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M4 21q-.825 0-1.412-.587T2 19V8q0-.825.588-1.412T4 6h4V4q0-.825.588-1.412T10 2h4q.825 0 1.413.588T16 4v2h4q.825 0 1.413.588T22 8v11q0 .825-.587 1.413T20 21zm0-2h16V8H4zm6-13h4V4h-4zM4 19V8z" />
                            </svg>
                            人才需求
                        </p-tab>
                        <p-tab [value]="6">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M11 19.425v-6.85L5 9.1v6.85zm2 0l6-3.475V9.1l-6 3.475zm-2 2.3L4 17.7q-.475-.275-.737-.725t-.263-1v-7.95q0-.55.263-1T4 6.3l7-4.025Q11.475 2 12 2t1 .275L20 6.3q.475.275.738.725t.262 1v7.95q0 .55-.262 1T20 17.7l-7 4.025Q12.525 22 12 22t-1-.275m5-13.2l1.925-1.1L12 4l-1.95 1.125zm-4 2.325l1.95-1.125L8.025 6.3l-1.95 1.125z" />
                            </svg>
                            物品需求
                        </p-tab>
                        <p-tab [value]="7">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="m9.25 22l-.4-3.2q-.325-.125-.612-.3t-.563-.375L4.7 19.375l-2.75-4.75l2.575-1.95Q4.5 12.5 4.5 12.338v-.675q0-.163.025-.338L1.95 9.375l2.75-4.75l2.975 1.25q.275-.2.575-.375t.6-.3l.4-3.2h5.5l.4 3.2q.325.125.613.3t.562.375l2.975-1.25l2.75 4.75l-2.575 1.95q.025.175.025.338v.674q0 .163-.05.338l2.575 1.95l-2.75 4.75l-2.95-1.25q-.275.2-.575.375t-.6.3l-.4 3.2zm2.8-6.5q1.45 0 2.475-1.025T15.55 12t-1.025-2.475T12.05 8.5q-1.475 0-2.488 1.025T8.55 12t1.013 2.475T12.05 15.5" />
                            </svg>
                            设置
                        </p-tab>
                    </p-tablist>
                </p-tabs>
                <div style="padding-top: 2rem;"></div>
                <div class="flex flex-col w-full items-center">
                    <div class="flex gap-4 w-full" *ngIf="selectedTab === 0">
                        <div class="flex flex-col h-full w-9/12">
                            <div class="rounded-border border border-surface p-6 w-full">
                                <span class="font-semibold text-lg">团队介绍</span>
                                <div style="padding-top: 1rem;"></div>
                                <div [innerHTML]="parseMarkdown(Base64.decodeBase64(data.teamIntroduce))"
                                     *ngIf="data.teamIntroduce"></div>
                            </div>
                        </div>
                        <div class="flex flex-col gap-2">
                            <div class="p-2 w-full">
                                <span class="font-semibold text-lg">故事线</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full"
                                                     [style]="{ 'width': data['storylineCountDoing'] * 100/data['storylineCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-orange-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storylineCountDoing'] * 100 / data['storylineCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full"
                                                     [style]="{ 'width': data['storylineCountDone']*100/data['storylineCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storylineCountDone'] * 100 / data['storylineCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">废弃的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full"
                                                     [style]="{ 'width': data['storylineCountTrash']*100/data['storylineCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storylineCountTrash'] * 100 / data['storylineCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storylineCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <!-- 极其细小的分隔线 -->
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <div class="p-2 w-full">
                                <span class="font-semibold text-lg">分镜表</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full"
                                                     [style]="{ 'width': data['storyboardCountDoing']*100/data['storyboardCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-orange-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storyboardCountDoing'] * 100 / data['storyboardCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full"
                                                     [style]="{ 'width': data['storyboardCountDone']/data['storyboardCountAll']*100+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storyboardCountDone'] * 100 / data['storyboardCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">废弃的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full"
                                                     [style]="{ 'width': data['storyboardCountTrash']*100/data['storyboardCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['storyboardCountTrash'] * 100 / data['storyboardCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['storyboardCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <!-- 极其细小的分隔线 -->
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <div class="p-2 w-full">
                                <span class="font-semibold text-lg">剧本</span>
                                <div style="padding-top: 1rem;"></div>
                                <ul class="list-none p-0 m-0">
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">正在创作的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 flex items-center"
                                             *ngIf="data['scriptCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-orange-500 h-full"
                                                     [style]="{ 'width': data['scriptCountDoing']*100/data['scriptCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-orange-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['scriptCountDoing'] * 100 / data['scriptCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 flex items-center"
                                             *ngIf="data['scriptCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 h-full ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">已完成的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['scriptCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-700 h-full"
                                                     [style]="{ 'width': data['scriptCountDone']*100/data['scriptCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['scriptCountDone'] * 100 / data['scriptCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['scriptCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                    <li class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                                        <div>
                                        <span
                                            class="text-surface-900 dark:text-surface-0 font-medium mr-2 mb-1 md:mb-0">废弃的</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['scriptCountAll'] !== 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full"
                                                     [style]="{ 'width': data['scriptCountTrash']*100/data['scriptCountAll']+'%' }"></div>
                                            </div>
                                            <span
                                                class="text-cyan-500 ml-4 font-medium">{{ roundToOneDecimalPlace(data['scriptCountTrash'] * 100 / data['scriptCountAll']) }}
                                                %</span>
                                        </div>
                                        <div class="mt-2 md:mt-0 ml-0 md:ml-20 flex items-center"
                                             *ngIf="data['scriptCountAll'] === 0">
                                            <div
                                                class="bg-surface-300 dark:bg-surface-500 rounded-border overflow-hidden w-40 lg:w-24"
                                                style="height: 8px">
                                                <div class="bg-cyan-500 h-full" style="width: 0%"></div>
                                            </div>
                                            <span class="text-cyan-500 ml-4 font-medium">0%</span>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div *ngIf="selectedTab === 1" class="w-full">
                        <p-menu #menu [popup]="true" [model]="overlayMenuItems"
                                (click)="processOptionsMenu($event)" />
                        <p-table
                            #dt1
                            [value]="members"
                            dataKey="id"
                            [rows]="10"
                            [rowsPerPageOptions]="[10, 20, 30]"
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
                                    <button pButton label="添加成员" class="p-button-outlined mb-2"
                                            icon="pi pi-plus"
                                            (click)="addMemberWindowDisplay = true"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <button pButton label="清空搜索框" class="p-button-outlined mb-2"
                                            icon="pi pi-filter-slash"
                                            (click)="clear(dt1)"></button>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text" (input)="onGlobalFilterUser($event)"
                                               placeholder="请输入艺名或职务" />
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
                                            艺名
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem">
                                        <div class="flex justify-between items-center">
                                            电话号码
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem">
                                        <div class="flex justify-between items-center">
                                            微信号
                                        </div>
                                    </th>
                                    <th style="min-width: 8rem">
                                        <div class="flex justify-between items-center">
                                            职务
                                        </div>
                                    </th>
                                    <th style="min-width: 4rem"  *ngIf="data.isInTeam">
                                        <div class="flex justify-between items-center">
                                            可见性（对外）
                                        </div>
                                    </th>
                                    <th style="min-width: 4rem">
                                        <div class="flex justify-between items-center">
                                            资质认证
                                        </div>
                                    </th>
                                    <th style="min-width: 2rem">
                                        <div class="flex justify-between items-center">
                                            操作
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-customer>
                                <tr>
                                    <td>
                                        {{ customer.uid }}
                                    </td>
                                    <td>
                                        {{ customer.username }}
                                    </td>
                                    <td>
                                        {{ customer.name }}
                                    </td>
                                    <td>
                                        {{ customer.phone }}
                                    </td>
                                    <td>
                                        {{ customer.Wechat }}
                                    </td>
                                    <td>
                                        {{ customer.permission }}
                                    </td>
                                    <td *ngIf="data.isInTeam">
                                        <p-checkbox id="checkOption1" name="option" value="Chicago" [binary]="true"
                                            [(ngModel)]="(customer.showYouInThisTeam)" *ngIf="data.uid !== customer.uid" disabled></p-checkbox>
                                        <p-checkbox id="checkOption1" name="option" value="Chicago" [binary]="true"
                                            (onChange)="onVisibilityChange($event)" [(ngModel)]="(customer.showYouInThisTeam)" *ngIf="data.uid === customer.uid"></p-checkbox>
                                    </td>
                                    <td>
                                        <p-checkbox [(ngModel)]="customer.isVerified" [binary]="true"
                                               disabled />
                                    </td>
                                    <td>
                                        <div class="flex gap-2">
                                            <p-button icon="pi pi-eye" styleClass="h-full"
                                                      severity="info" [outlined]="true"
                                                      [routerLink]="['/details/UsrDetail']"
                                                      [queryParams]="{userId: customer.uid}"></p-button>
                                            <button type="button" pButton icon="pi pi-chevron-down" label="更多"
                                                    (click)="displayOverlayMenu(menu, $event, customer)"
                                                    style="width:auto"
                                                    *ngIf="isAdminInTeam"></button>
                                        </div>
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

                    <div *ngIf="selectedTab === 2" class="w-full">
                        <div class="flex w-full gap-4 items-center">
                            <div></div>
                            <p-button label="创建故事线项目" icon="pi pi-plus"
                                      (click)="addStorylineWindowDisplay = true"></p-button>
                            <p-selectbutton [(ngModel)]="selectedOptionCreateStoryline"
                                            [options]="TheOptions"
                                            (onChange)="processSelectbuttonCreateStorylineChange($event)"
                                            [allowEmpty]="false">
                            </p-selectbutton>
                            <p-iconfield iconPosition="left" class="ml-auto">
                                <p-inputicon>
                                    <i class="pi pi-search"></i>
                                </p-inputicon>
                                <input pInputText type="text" (input)="onGlobalFilterStorylines($event)"
                                       style="width: 18rem"
                                       placeholder="请输入故事线名称/故事线描述" />
                            </p-iconfield>
                        </div>
                        <div style="height: 10px"></div>
                        <div class="flex w-full gap-4 items-center">
                            <div *ngIf="storylines.length === 0"></div>
                            <p-dataview [value]="storylines" [layout]="layout" [rows]="9" [paginator]="true"
                                        [class]="'w-full h-full'">
                                <ng-template #list let-items>
                                    <div class="flex flex-col">
                                        <div *ngFor="let item of items; let i = index">
                                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                                <div class="md:w-40 relative">
                                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                                         src="{{ item.image }}"
                                                         [alt]="item.name" />
                                                </div>
                                                <div
                                                    class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                                    <div
                                                        class="flex flex-row md:flex-col justify-between items-start gap-2">
                                                        <div>
                                                            <div class="text-lg font-medium mt-2">{{ item.name }}
                                                            </div>
                                                            <span
                                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.description }}</span>
                                                        </div>
                                                    </div>
                                                    <div class="flex flex-col md:items-end gap-8">
                                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                                      severity="primary"
                                                                      [routerLink]="['/functions/editStoryline']"
                                                                      [queryParams]="{storylineId: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"
                                                                      *ngIf="!item.isInTrash && (isAdminInTeam || data.permission === '编剧')"></p-button>
                                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                                      [routerLink]="['/functions/ViewStoryline']"
                                                                      [queryParams]="{storylineId: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"></p-button>
                                                            <!--                                                            <p-button icon="pi pi-cog" styleClass="h-full"-->
                                                            <!--                                                                      severity="warn"></p-button>-->
                                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                                      severity="danger"
                                                                      (click)="deleteStoryline(item.id)"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && !item.isInTrash"></p-button>
                                                            <p-button icon="pi pi-refresh" styleClass="h-full"
                                                                      severity="secondary"
                                                                      (click)="restoreStoryline(item)"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && item.isInTrash"></p-button>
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
                    </div>

                    <div *ngIf="selectedTab === 3" class="w-full">
                        <div class="flex w-full gap-4 items-center">
                            <div></div>
                            <p-button label="创建剧本" icon="pi pi-plus"
                                      (click)="addScriptWindowDisplay = true"></p-button>
                            <p-selectbutton [(ngModel)]="selectedOptionCreateScript"
                                            [options]="TheOptions"
                                            (onChange)="processSelectbuttonCreateScriptChange($event)"
                                            [allowEmpty]="false">
                            </p-selectbutton>
                            <p-iconfield iconPosition="left" class="ml-auto">
                                <p-inputicon>
                                    <i class="pi pi-search"></i>
                                </p-inputicon>
                                <input pInputText type="text" (input)="onGlobalFilterScripts($event)"
                                       style="width: 18rem"
                                       placeholder="请输入剧本名称/剧本描述" />
                            </p-iconfield>
                        </div>
                        <div style="height: 10px"></div>
                        <div class="flex w-full gap-4 items-center">
                            <div *ngIf="scripts.length === 0"></div>
                            <p-dataview [value]="scripts" [layout]="layout" [rows]="9" [paginator]="true"
                                        [class]="'w-full h-full'">
                                <ng-template #list let-items>
                                    <div class="flex flex-col">
                                        <div *ngFor="let item of items; let i = index">
                                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                                <div class="md:w-40 relative">
                                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                                         src="{{ item.image }}"
                                                         [alt]="item.name" />
                                                </div>
                                                <div
                                                    class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                                    <div
                                                        class="flex flex-row md:flex-col justify-between items-start gap-2">
                                                        <div>

                                                            <div class="text-lg font-medium mt-2">{{ item.name }}
                                                            </div>
                                                            <span
                                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.description }}</span>
                                                        </div>
                                                    </div>
                                                    <div class="flex flex-col md:items-end gap-8">
                                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                                            <!-- todo: 修改剧本编辑页面的路由 -->
                                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                                      severity="primary"
                                                                      [routerLink]="['/functions/editScript']"
                                                                      [queryParams]="{ScriptId: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"
                                                                      *ngIf="!item.isInTrash && (isAdminInTeam || data.permission === '编剧')"></p-button>
                                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                                      [routerLink]="['/functions/viewScript']"
                                                                      [queryParams]="{ScriptId: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"></p-button>
                                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                                      severity="danger"
                                                                      (click)="deleteScript(item.id)"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && !item.isInTrash"></p-button>
                                                            <p-button icon="pi pi-refresh" styleClass="h-full"
                                                                      severity="secondary"
                                                                      (click)="restoreScript(item)"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && item.isInTrash"></p-button>
                                                            <!--                                                            <p-button icon="pi pi-cog" styleClass="h-full"-->
                                                            <!--                                                                      severity="warn"></p-button>-->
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
                    </div>

                    <div *ngIf="selectedTab === 4" class="w-full">
                        <div class="flex w-full gap-4 items-center">
                            <div></div>
                            <p-button label="创建分镜表" icon="pi pi-plus"
                                      (click)="addStoryboardWindowDisplay = true"></p-button>
                            <p-selectbutton [(ngModel)]="selectedOptionCreateStoryboard"
                                            [options]="TheOptions"
                                            (onChange)="processSelectbuttonCreateStoryboardChange($event)"
                                            [allowEmpty]="false">
                            </p-selectbutton>
                            <p-iconfield iconPosition="left" class="ml-auto">
                                <p-inputicon>
                                    <i class="pi pi-search"></i>
                                </p-inputicon>
                                <input pInputText type="text" (input)="onGlobalFilterStoryboards($event)"
                                       style="width: 18rem"
                                       placeholder="请输入分镜表名称/分镜表描述" />
                            </p-iconfield>
                        </div>
                        <div style="height: 10px"></div>
                        <div class="flex w-full gap-4 items-center">
                            <div *ngIf="storyboards.length === 0"></div>
                            <p-dataview [value]="storyboards" [layout]="layout" [rows]="9" [paginator]="true"
                                        [class]="'w-full h-full'">
                                <ng-template #list let-items>
                                    <div class="flex flex-col">
                                        <div *ngFor="let item of items; let i = index">
                                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                                <div class="md:w-40 relative">
                                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                                         src="{{ item.image }}"
                                                         [alt]="item.name" />
                                                </div>
                                                <div
                                                    class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                                    <div
                                                        class="flex flex-row md:flex-col justify-between items-start gap-2">
                                                        <div>
                                                            <div class="text-lg font-medium mt-2">{{ item.name }}
                                                            </div>
                                                            <span
                                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.description }}</span>
                                                        </div>
                                                    </div>
                                                    <div class="flex flex-col md:items-end gap-8">
                                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                                            <!-- todo: 修改分镜表编辑页面的路由 -->
                                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                                      severity="primary"
                                                                      [routerLink]="['/functions/editStoryboard']"
                                                                      [queryParams]="{id: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"
                                                                      *ngIf="!item.isDeleted && (isAdminInTeam || data.permission === '编剧')"></p-button>
                                                            <p-button icon=" pi pi-eye
                                                " severity="info" styleClass="h-full"
                                                                      [routerLink]="['/functions/ViewStoryboard']"
                                                                      [queryParams]="{id: item.id, type: 'team', reference: '/details/teamDetails?teamid=' + teamId}"></p-button>
                                                            <!--                                                            <p-button icon="pi pi-cog" styleClass="h-full"-->
                                                            <!--                                                                      severity="warn"></p-button>-->
                                                            <p-button icon="pi pi-refresh" styleClass="h-full"
                                                                      severity="secondary"
                                                                      (click)="restoreStoryboard(item, 'team')"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && item.isDeleted"></p-button>
                                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                                      severity="danger"
                                                                      (click)="deleteStoryboard(item, 'team')"
                                                                      *ngIf="(isAdminInTeam || data.permission === '编剧') && !item.isDeleted"></p-button>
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
                    </div>

                    <div *ngIf="selectedTab === 5" class="w-full">
                        <p-table
                            #dt1
                            [value]="talentsdemand1"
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
                                    <div style="padding-left: 0.5rem;"></div>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text" (input)="onGlobalFilter($event)"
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
                                    <th style="min-width: 6em">
                                        <div class="flex justify-between items-center">
                                            结算方式
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem">
                                        <div class="flex justify-between items-center">
                                            需求描述
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem">
                                        <div class="flex justify-between items-center">
                                            联系方式
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            状态
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-talentsdemand1>
                                <tr>
                                    <td>
                                        {{ talentsdemand1.position }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.SurplusNumber }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.salary }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.MeansOfPayments }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.RequirementDescription }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.contact }}
                                    </td>
                                    <td>
                                        {{ talentsdemand1.condition }}
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">暂时没有发布相关的人才需求</td>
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

                <div *ngIf="selectedTab === 6" class="w-full">
                    <p-table
                        #dt1
                        [value]="RequirementsForItems"
                        dataKey="id"
                        [rows]="10"
                        [loading]="loading"
                        [rowHover]="true"
                        [rowsPerPageOptions]="[10, 20, 30]"
                        [showGridlines]="true"
                        [paginator]="true"
                        [globalFilterFields]="['name', 'country.name', 'representative.name', 'status']"
                        responsiveLayout="scroll"
                    >
                        <ng-template #caption>
                            <div style="padding-top: 2px;"></div>
                            <div class="flex justify-between items-center flex-column sm:flex-row">
                                <button pButton label="清空搜索框" class="p-button-outlined mb-2"
                                        icon="pi pi-filter-slash"
                                        (click)="clear(dt1)"></button>
                                <p-iconfield iconPosition="left" class="ml-auto">
                                    <p-inputicon>
                                        <i class="pi pi-search"></i>
                                    </p-inputicon>
                                    <input pInputText type="text" (input)="onGlobalFilterItems(dt1, $event)"
                                           placeholder="请输入物品名" />
                                </p-iconfield>
                            </div>
                        </ng-template>
                        <ng-template #header>
                            <tr>
                                <th style="min-width: 6rem">
                                    <div class="flex justify-between items-center">
                                        物品名
                                    </div>
                                </th>
                                <th style="min-width: 6rem">
                                    <div class="flex justify-between items-center">
                                        需要物品数量
                                    </div>
                                </th>
                                <th style="min-width: 6em">
                                    <div class="flex justify-between items-center">
                                        定价
                                    </div>
                                </th>
                                <th style="min-width: 6em">
                                    <div class="flex justify-between items-center">
                                        结算方式
                                    </div>
                                </th>
                                <th style="min-width: 10rem">
                                    <div class="flex justify-between items-center">
                                        需求描述
                                    </div>
                                </th>
                                <th style="min-width: 10rem">
                                    <div class="flex justify-between items-center">
                                        联系方式
                                    </div>
                                </th>
                                <th style="min-width: 6rem">
                                    <div class="flex justify-between items-center">
                                        状态
                                    </div>
                                </th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-item>
                            <tr>
                                <td>
                                    {{ item.ItemName }}
                                </td>
                                <td>
                                    {{ item.ItemNumber }}
                                </td>
                                <td>
                                    {{ item.price }}
                                </td>
                                <td>
                                    {{ item.MeansOfPayments }}
                                </td>
                                <td>
                                    {{ item.RequirementDescription }}
                                </td>
                                <td>
                                    {{ item.contact }}
                                </td>
                                <td>
                                    {{ item.Status }}
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template #emptymessage>
                            <tr>
                                <td colspan="8">没有相关内容。</td>
                            </tr>
                        </ng-template>
                        <ng-template #loadingbody>
                            <tr>
                                <td colspan="8">Loading...</td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class teamInfoDetail implements OnInit {

    @ViewChild('filter') filter!: ElementRef;

    teamIntro: string = '';
    teamId: string = '';

    selectedTab = 0;

    displayConfirmation: boolean = false;
    addMemberWindowDisplay: boolean = false;
    memberName = '';
    memberPermisssion: any = '人事管理员';
    roles = [
        { label: '人事管理员', value: '人事管理员', description: '管理人事的人员' },
        { label: '作曲', value: '作曲', description: '作曲的人员' },
        { label: '作词', value: '作词', description: '作词的人员' },
        { label: '编曲', value: '编曲', description: '编曲的人员' },
        { label: '出品人', value: '出品人', description: '出品人' },
        { label: '制片主任', value: '制片主任', description: '管理整个剧组' },
        {
            label: '制片人',
            value: '制片人',
            description: '一般指电影公司的老板或资方代理人。负责统筹指挥影片的筹备和投产，有权改动剧本情节，决定导演和主要演员的人选等。'
        },
        { label: '剧务', value: '剧务', description: '剧务' },
        { label: '剧组管理员', value: '剧组管理员', description: '具有修改剧组设置权限的人' },
        {
            label: '副导演',
            value: '副导演',
            description: '代表导演组与制片主任合作编制切实可行的摄制计划，协助导演选演员并根据导演要求指导临时演员、群众演员和特技效果。'
        }
    ];
    memberDescription: any;

    talentsdemand1: TalentsDemand[] = [];
    originaltalentsdemand1: TalentsDemand[] = [];
    RequirementsForItems: RequirementsForItems[] = [];
    originalRequirementsForItems: RequirementsForItems[] = [];
    statuses: any[] = [];
    selectedUser: any;
    loading: boolean = false;
    isAMemberOfTeam: boolean = false;
    isAdminInTeam: boolean = false;
    layout: 'list' | 'grid' = 'list';
    protected readonly Base64 = Base64;
    showUserWindow: boolean = false;
    addStorylineWindowDisplay: boolean = false;
    storylineTitle: string = '';
    storylineDescription: string = '';
    storylineCover: string = '';
    addScriptWindowDisplay: boolean = false;
    scriptTitle = '';
    scriptDescription = '';
    scriptCover = '';
    addStoryboardWindowDisplay: boolean = false;
    storyboardTitle = '';
    storyboardDescription = '';
    storyboardCover = '';
    selectedOptionCreateScript = 'all';
    selectedOptionCreateStoryboard = 'all';
    selectedOptionCreateStoryline = 'all';
    TheOptions = [
        { label: '所有', value: 'all' },
        { label: '正在做的', value: 'doing' },
        { label: '已完成的', value: 'done' },
        { label: '废弃的', value: 'trash' }
    ];
    user: User = {
        username: '',
        name: '',
        phone: '',
        wechat: '',
        email: '',
        avatar: '',
        role: '',
        QQ: '',
        isVerified: false
    };
    mpMemberPermissionToDescription: Map<string, string> = new Map<string, string>();
    members = [];
    originalMembers = [];
    scripts = [];
    originalScripts = [];
    storylines = [];
    originalStorylines = [];
    storyboards = [];
    originalStoryboards = [];
    data = {
        'uid': '',
        'isInTeam': false,
        'isAdminInTeam': false,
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
        'teamAvatar': 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg',
        'teamDescription': '一个神奇的团队',
        'teamName': '神奇的团队',
        'theEmailOfTeam': '23',
        'thePhoneOfTeam': '23',
        'location': null,
        'theWechatOfTeam': null,
        'teamIntroduce': '<p>没有相关的团队介绍</p>'
    };

    overlayMenuItems = [
        {
            label: '查看详细信息',
            icon: 'pi pi-id-card',
            command: (event: any) => {
                this.showUserWindow = true;
                fetch(ApiService.getApiUrl() + '/api/user/getUserInfo?uid=' + this.selectedUser + '&teamId=' + this.teamId, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    }
                }).then(response => response.json()).then(data => {
                    if (data.status === 'success') {
                        this.user.avatar = data.avatar;
                        this.user.email = data.email;
                        this.user.name = data.name;
                        this.user.phone = data.phone;
                        this.user.QQ = data.QQ;
                        this.user.role = data.role;
                        this.user.username = data.username;
                        this.user.wechat = data.wechat;
                        this.user.isVerified = data.isVerified;
                    } else {
                        this.showWarnViaToast('警告', data.message);
                    }
                }).catch(error => {
                    this.showErrorViaToast('失败', error);
                });
            }
        },
        {
            label: '删除用户',
            icon: 'pi pi-user-minus',
            command: (event: any) => {
                this.openConfirmation();
            }
        }
    ];

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(event: Event) {
        this.talentsdemand1 = this.originaltalentsdemand1.filter((talentsdemand1) => {
            return talentsdemand1.position.toLowerCase().includes((event.target as HTMLInputElement).value.toLowerCase());
        });
    }

    loadTeamMembers() {
        fetch(ApiService.getApiUrl() + '/api/team/members?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                const members = data.data.map((member: any) => {
                    return {
                        ...member,
                        showYouInThisTeam: member.showYouInThisTeam === 1 ? true : false,
                        isVerified: member.isVerified === 1 ? true : false,
                    };
                });
                this.members = members;
                this.originalMembers = this.members;
            }
        });
    }

    loadScripts() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=team&teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.scripts = data.data;
                this.originalScripts = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadScriptsStatusDoing() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=team&teamId=' + this.teamId + '&status=doing', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.scripts = data.data;
                this.originalScripts = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadScriptsStatusDone() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list?type=team&teamId=' + this.teamId + '&status=done', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.scripts = data.data;
                this.originalScripts = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStoryboards() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=team&teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyboards = data.data;
                this.originalStoryboards = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStoryboardsStatusDoing() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=team&teamId=' + this.teamId + '&status=doing', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyboards = data.data;
                this.originalStoryboards = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStoryboardsStatusDone() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list?type=team&teamId=' + this.teamId + '&status=done', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyboards = data.data;
                this.originalStoryboards = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStorylines() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=team&teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storylines = data.data;
                this.originalStorylines = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStorylinesStatusDoing() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=team&teamId=' + this.teamId + '&status=doing', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storylines = data.data;
                this.originalStorylines = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStorylinesStatusDone() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list?type=team&teamId=' + this.teamId + '&status=done', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storylines = data.data;
                this.originalStorylines = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    onTabChange($event: MouseEvent) {
        if (this.selectedTab === 7) {
            // todo: 跳转到团队设置页面
            window.location.href = '/teams/teamManagement?teamid=' + this.teamId;
        } else if (this.selectedTab === 1) {
            this.loadTeamMembers();
        } else if (this.selectedTab === 2) {
            this.selectedOptionCreateStoryline = 'all';
            this.loadStorylines();
        } else if (this.selectedTab === 3) {
            this.selectedOptionCreateScript = 'all';
            this.loadScripts();
        } else if (this.selectedTab === 4) {
            this.selectedOptionCreateStoryboard = 'all';
            this.loadStoryboards();
        } else if (this.selectedTab === 0) {
            fetch(ApiService.getApiUrl() + '/api/team/overview?teamId=' + this.teamId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.data = data.data;
                    this.isAMemberOfTeam = this.data['isInTeam'];
                    this.isAdminInTeam = this.data['isAdminInTeam'];
                    console.log(this.data);
                }
            });
        } else if (this.selectedTab === 5) {
            fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team?teamId=' + this.teamId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.talentsdemand1 = data.data;
                    this.originaltalentsdemand1 = data.data;
                }
            });
        } else if (this.selectedTab === 6) {
            fetch(ApiService.getApiUrl() + '/api/team/requirementsforitems/list?teamId=' + this.teamId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.RequirementsForItems = data.data;
                    this.originalRequirementsForItems = data.data;
                }
            });
        }
    }

    // todo: 最开始时候要加载概况数据

    constructor(private route: ActivatedRoute, private service: MessageService) {
    }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.teamId = params['teamid'];
        });
        fetch(ApiService.getApiUrl() + '/api/team/overview?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.data = data.data;
                this.isAMemberOfTeam = this.data['isInTeam'];
                this.isAdminInTeam = this.data['isAdminInTeam'];
            }
        });
        fetch(ApiService.getApiUrl() + '/api/team/getPermission', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.roles = data.data;
                for (let role of this.roles) {
                    this.mpMemberPermissionToDescription.set(role.value, role.description);
                }
                this.memberPermisssion = '人事管理员';
                this.onRoleChange1(this.memberPermisssion);
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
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

    openConfirmation() {
        this.displayConfirmation = true;
    }

    closeConfirmationIfYes(uid: any) {
        fetch(ApiService.getApiUrl() + '/api/team/members/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                'teamId': this.teamId,
                'uid': uid
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '删除用户成功');
                this.loadTeamMembers();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        });
        this.displayConfirmation = false;
    }

    closeConfirmationIfNo() {
        this.displayConfirmation = false;
    }

    parseMarkdown(markdown: string): string | Promise<string> {
        return marked(markdown);
    }

    // todo: 以下四个方法需要实现

    onGlobalFilterStoryboards($event: Event) {
        this.storyboards = this.originalStoryboards.filter((storyboard: any) => {
            return storyboard.name.includes(($event.target as HTMLInputElement).value) || storyboard.description.includes(($event.target as HTMLInputElement).value);
        });
    }

    onGlobalFilterScripts($event: Event) {
        this.scripts = this.originalScripts.filter((script: any) => {
            return script.name.includes(($event.target as HTMLInputElement).value || script.description.includes(($event.target as HTMLInputElement).value));
        });
    }

    onGlobalFilterStorylines($event: Event) {
        this.storylines = this.originalStorylines.filter((storyline: any) => {
            return storyline.name.includes(($event.target as HTMLInputElement).value || storyline.description.includes(($event.target as HTMLInputElement).value));
        });
    }

    processOptionsMenu($event: MouseEvent) {
        console.log($event);
    }

    onGlobalFilterUser($event: Event) {
        this.members = this.originalMembers.filter((member: any) => {
            return member.name.includes(($event.target as HTMLInputElement).value) || member.permission.includes(($event.target as HTMLInputElement).value);
        });
    }

    displayOverlayMenu(menu: Menu, $event: MouseEvent, user: any) {
        this.selectedUser = user.uid;
        if (this.selectedUser === this.data['uid']) {
            this.overlayMenuItems = [
                {
                    label: '查看详细信息',
                    icon: 'pi pi-id-card',
                    command: (event: any) => {
                        this.showUserWindow = true;
                        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo?uid=' + this.selectedUser + '&teamId=' + this.teamId, {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Cookies': document.cookie
                            }
                        }).then(response => response.json()).then(data => {
                            if (data.status === 'success') {
                                this.user.avatar = data.avatar;
                                this.user.email = data.email;
                                this.user.name = data.name;
                                this.user.phone = data.phone;
                                this.user.QQ = data.QQ;
                                this.user.role = data.role;
                                this.user.username = data.username;
                                this.user.wechat = data.wechat;
                                this.user.isVerified = data.isVerified;
                            } else {
                                this.showWarnViaToast('警告', data.message);
                            }
                        }).catch(error => {
                            this.showErrorViaToast('失败', error);
                        });
                    }
                },
                {
                    label: '删除用户',
                    icon: 'pi pi-user-minus',
                    command: (event: any) => {
                        this.openConfirmation();
                    }
                }
            ];
        } else {
            this.overlayMenuItems = [
                {
                    label: '查看详细信息',
                    icon: 'pi pi-id-card',
                    command: (event: any) => {
                        this.showUserWindow = true;
                        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo?uid=' + this.selectedUser + '&teamId=' + this.teamId, {
                            method: 'GET',
                            headers: {
                                'Content-Type': 'application/json',
                                'Cookies': document.cookie
                            }
                        }).then(response => response.json()).then(data => {
                            if (data.status === 'success') {
                                this.user.avatar = data.avatar;
                                this.user.email = data.email;
                                this.user.name = data.name;
                                this.user.phone = data.phone;
                                this.user.QQ = data.QQ;
                                this.user.role = data.role;
                                this.user.username = data.username;
                                this.user.wechat = data.wechat;
                                this.user.isVerified = data.isVerified;
                            } else {
                                this.showWarnViaToast('警告', data.message);
                            }
                        }).catch(error => {
                            this.showErrorViaToast('失败', error);
                        });
                    }
                },
                {
                    label: '删除用户',
                    icon: 'pi pi-user-minus',
                    command: (event: any) => {
                        this.openConfirmation();
                    }
                }
            ];
        }
        menu.toggle($event);
    }

    addMemberProcess() {
        fetch(ApiService.getApiUrl() + '/api/team/invitation/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                'teamId': this.teamId,
                'receiverId': this.memberName,
                'permissionName': this.memberPermisssion
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                fetch(ApiService.getApiUrl() + '/api/message/invitation/send', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    },
                    body: JSON.stringify({
                        'receiverName': this.memberName,
                        'messageContent': '<p>我们真诚地邀请您加入我们的团队，一起创造美好的作品！<a class="underline-offset-2" href="/teams/acceptInvitation?teamId=' + this.teamId + '&InvitationHashId=' + data.InvitationHashId + '">点击这里接受邀请</a></p>',
                        'teamId': this.teamId
                    })
                }).then(response => response.json()).then(data => {
                    if (data.status === 'success') {
                        this.showSuccessViaToast('成功', '邀请函发送成功！');
                        this.addMemberWindowDisplay = false;
                        timeout(50);
                        window.location.reload();
                    } else {
                        this.showErrorViaToast('失败', data.message);
                    }
                }).catch(error => {
                    this.showErrorViaToast('失败', error);
                    this.addMemberWindowDisplay = false;
                });
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
            this.addMemberWindowDisplay = false;
        });
    }

    onRoleChange($event: Event) {
        this.memberDescription = this.mpMemberPermissionToDescription.get(($event.target as HTMLInputElement).value);
    }

    onRoleChange1(str) {
        this.memberDescription = this.mpMemberPermissionToDescription.get(str);
    }

    roundToOneDecimalPlace(value: number): string {
        return value.toFixed(1);
    }

    addStorylineProcess() {
        if (this.storylineCover === '') {
            this.storylineCover = undefined;
        }
        fetch(ApiService.getApiUrl() + '/api/storylines/team/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId,
                StorylineName: this.storylineTitle,
                StorylineDescription: this.storylineDescription,
                Cover: this.storylineCover
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '创建故事线成功');
                this.addStorylineWindowDisplay = false;
                timeout(50);
                if (this.selectedOptionCreateStoryline === 'all') {
                    this.loadStorylines();
                } else if (this.selectedOptionCreateStoryline === 'doing') {
                    this.loadStorylinesStatusDoing();
                } else if (this.selectedOptionCreateStoryline === 'done') {
                    this.loadStorylinesStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
            this.addStorylineWindowDisplay = false;
        });
    }

    addScriptProcess() {
        if (this.scriptCover === '') {
            this.scriptCover = undefined;
        }
        if (this.scriptTitle === '') {
            this.showErrorViaToast('失败', '剧本名称不能为空');
            return;
        }
        fetch(ApiService.getApiUrl() + '/api/scripts/team/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId,
                ScriptName: this.scriptTitle,
                ScriptDescription: this.scriptDescription,
                Cover: this.scriptCover
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '创建剧本成功');
                this.addScriptWindowDisplay = false;
                timeout(50);
                if (this.selectedOptionCreateScript === 'all') {
                    this.loadScripts();
                } else if (this.selectedOptionCreateScript === 'doing') {
                    this.loadScriptsStatusDoing();
                } else if (this.selectedOptionCreateScript === 'done') {
                    this.loadScriptsStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
            this.addScriptWindowDisplay = false;
        });
    }

    addStoryboardProcess() {
        if (this.storyboardCover === '') {
            this.storyboardCover = undefined;
        }
        fetch(ApiService.getApiUrl() + '/api/storyboard/team/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId,
                StoryboardName: this.storyboardTitle,
                StoryboardDescription: this.storyboardDescription,
                Cover: this.storyboardCover
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '创建分镜表成功');
                this.addStoryboardWindowDisplay = false;
                timeout(50);
                if (this.selectedOptionCreateStoryboard === 'all') {
                    this.loadStoryboards();
                } else if (this.selectedOptionCreateStoryboard === 'doing') {
                    this.loadStoryboardsStatusDoing();
                } else if (this.selectedOptionCreateStoryboard === 'done') {
                    this.loadStoryboardsStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
            this.addStoryboardWindowDisplay = false;
        });
    }

    processSelectbuttonCreateScriptChange($event: SelectButtonChangeEvent) {
        if ($event.value === 'all') {
            this.loadScripts();
        } else if ($event.value === 'doing') {
            this.loadScriptsStatusDoing();
        } else if ($event.value === 'done') {
            this.loadScriptsStatusDone();
        } else if ($event.value === 'trash') {
            this.loadScriptsStatusTrash();
        }
    }

    processSelectbuttonCreateStoryboardChange($event: SelectButtonChangeEvent) {
        console.log($event.value);
        if ($event.value === 'all') {
            this.loadStoryboards();
        } else if ($event.value === 'doing') {
            this.loadStoryboardsStatusDoing();
        } else if ($event.value === 'done') {
            this.loadStoryboardsStatusDone();
        } else if ($event.value === 'trash') {
            this.loadStoryboardsStatusTrash();
        }
    }

    processSelectbuttonCreateStorylineChange($event: SelectButtonChangeEvent) {
        if ($event.value === 'all') {
            this.loadStorylines();
        } else if ($event.value === 'doing') {
            this.loadStorylinesStatusDoing();
        } else if ($event.value === 'done') {
            this.loadStorylinesStatusDone();
        } else if ($event.value === 'trash') {
            this.loadStorylinesStatusTrash();
        }
    }

    onGlobalFilterItems(dt1: Table, $event: Event) {

    }

    saveUser() {
        fetch(ApiService.getApiUrl() + '/api/team/members/modify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                role: this.user.role,
                uid: this.selectedUser,
                teamId: this.teamId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '修改用户信息成功');
                this.showUserWindow = false;
                this.loadTeamMembers();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
            this.showUserWindow = false;
        });
    }

    loadScriptsStatusTrash() {
        fetch(ApiService.getApiUrl() + '/api/scripts/list/team/trash?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.scripts = data.data;
                this.originalScripts = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStorylinesStatusTrash() {
        fetch(ApiService.getApiUrl() + '/api/storyline/list/trash?teamId=' + this.teamId + '&type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storylines = data.data;
                this.originalStorylines = data.data;
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStoryboardsStatusTrash() {
        fetch(ApiService.getApiUrl() + '/api/storyboard/list/trash?teamId=' + this.teamId + '&type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyboards = data.data;
                this.originalStoryboards = data.data;
                console.log(this.storyboards);
            } else {
                this.showWarnViaToast('警告', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('失败', error);
        });
    }

    restoreStoryboard(item: any, team: string) {
        fetch(ApiService.getApiUrl() + '/api/storyboard/team/restore', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({ StoryboardId: item.id })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功恢复分镜表');
                this.loadStoryboardsStatusTrash();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    deleteStoryboard(item: any, team: string) {
        fetch(ApiService.getApiUrl() + '/api/storyboard/team/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({ StoryboardId: item.id })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功删除分镜表');
                if (this.selectedOptionCreateStoryboard === 'all') {
                    this.loadStoryboards();
                } else if (this.selectedOptionCreateStoryboard === 'doing') {
                    this.loadStoryboardsStatusDoing();
                } else if (this.selectedOptionCreateStoryboard === 'done') {
                    this.loadStoryboardsStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    deleteStoryline(id) {
        fetch(ApiService.getApiUrl() + '/api/storyline/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                StorylineId: id,
                StorylineType: 'team'
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功删除故事线');
                if (this.selectedOptionCreateStoryline === 'all') {
                    this.loadStorylines();
                } else if (this.selectedOptionCreateStoryline === 'doing') {
                    this.loadStorylinesStatusDoing();
                } else if (this.selectedOptionCreateStoryline === 'done') {
                    this.loadStorylinesStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    deleteScript(id) {
        fetch(ApiService.getApiUrl() + '/api/scripts/team/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                ScriptId: id
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功删除剧本');
                if (this.selectedOptionCreateScript === 'all') {
                    this.loadScripts();
                } else if (this.selectedOptionCreateScript === 'doing') {
                    this.loadScriptsStatusDoing();
                } else if (this.selectedOptionCreateScript === 'done') {
                    this.loadScriptsStatusDone();
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    restoreScript(item: any) {
        fetch(ApiService.getApiUrl() + '/api/scripts/team/restore', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({ ScriptId: item.id })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功恢复剧本');
                this.loadScriptsStatusTrash();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    restoreStoryline(item: any) {
        fetch(ApiService.getApiUrl() + '/api/storyline/team/restore', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({ StorylineId: item.id })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '成功恢复故事线');
                this.loadStorylinesStatusTrash();
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    onVisibilityChange($event: CheckboxChangeEvent) {
        fetch(ApiService.getApiUrl() + '/api/team/teamMember/setshowYouInThisTeam', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                show: $event.checked,
                teamId: this.teamId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                if ($event.checked) {
                    this.showSuccessViaToast('修改成功', '您在团队中的可见性已经修改为对外可见');
                } else {
                    this.showSuccessViaToast('修改成功', '您在团队中的可见性已经修改为对外不可见');
                }
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '请检查网络连接');
        });
    }
}
