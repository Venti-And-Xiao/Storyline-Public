import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { ActivatedRoute } from '@angular/router';
import { TalentsDemand } from '../service/talentsdemand.service';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
import { Base64 } from '../../../base64';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { timeout } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { Select } from 'primeng/select';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import { QuillEditorComponent } from 'ngx-quill';
import Quill from 'quill';
import { ApiService } from '../../layout/service/api.service';
import { RequirementsForItems } from '../service/ItemsRequirement.service';
import { invitation } from '../service/invitation.service';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-team-management',
    standalone: true,
    imports: [
        TabList,
        Tabs,
        Tab,
        NgIf,
        FormsModule,
        ButtonDirective,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Tag,
        Button,
        InputTextarea,
        ToastModule,
        Dialog,
        Select,
        CheckboxModule,
        QuillEditorComponent
    ],
    template: `
        <p-toast />

        <p-dialog header="确认" [(visible)]="displayDeleteTeamDialog" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除该剧组</span>
            </div>
            <ng-template #footer>
                <p-button label="确定" icon="pi pi-check" (click)="deleteTeam()" class="p-button-text"
                          severity="danger" outlined></p-button>
                <p-button label="取消" icon="pi pi-times" (click)="displayDeleteTeamDialog = false"
                          class="p-button-text" text></p-button>
            </ng-template>
        </p-dialog>

        <p-dialog header="删除人才需求" [(visible)]="displayDeleteTalentsdemandDialog" [modal]="true"
                  [style]="{ width: '350px' }">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除该人才需求</span>
            </div>
            <ng-template #footer>
                <p-button label="确定" icon="pi pi-check" (click)="deleteTalentsdemand()" class="p-button-text"
                          severity="danger" outlined></p-button>
                <p-button label="取消" icon="pi pi-times" (click)="displayDeleteTalentsdemandDialog = false"
                          class="p-button-text" text></p-button>
            </ng-template>
        </p-dialog>

        <p-dialog header="退出剧组" [(visible)]="displayExitTeamDialog" [modal]="true" [closable]="false"
                  [responsive]="true" [style]="{ width: '350px' }" [class]="'h-fit'">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定退出该剧组</span>
            </div>
            <ng-template #footer>
                <p-button label="确定" icon="pi pi-check" (click)="exitTeam()" class="p-button-text"
                          severity="danger" outlined></p-button>
                <p-button label="取消" icon="pi pi-times" (click)="displayExitTeamDialog = false"
                          class="p-button-text" text></p-button>
            </ng-template>
        </p-dialog>

        <p-dialog header="添加人才需求" [(visible)]="showTalentsdemand1Window" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '60%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>招募职位（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.position" placeholder="招募职位"
                           style="width: 32rem;">
                    <span>职位描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="newTalentsdemand1.RequirementDescription"
                              placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>需要人数（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.SurplusNumber"
                           placeholder="需要人数" style="width: 32rem;" />
                    <span>薪资（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.salary" placeholder="薪资"
                           style="width: 32rem;" />
                    <span>结算方式（必填）</span>
                    <p-select [(ngModel)]="selectedMeanOfPayments" [options]="meanOfPayments"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <span>联系方式（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.contact" placeholder="联系方式"
                           style="width: 32rem;" />
                    <span>状态（必填）</span>
                    <p-select [(ngModel)]="selectedCondition" [options]="conditions"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="submitTalentsdemand()"></p-button>
                    </div>
                    <div style="padding-top: 2.5rem;"></div>        <!-- 潜意识里面想到的2.5-->
                </div>
            </div>
        </p-dialog>

        <p-dialog header="添加物品需求" [(visible)]="showRequirementsForItemsWindow" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '60%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>物品名（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.ItemName" placeholder="招募职位"
                           style="width: 32rem;">
                    <span>需求描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="newRequirementForItems.RequirementDescription"
                              placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>需要物品数量（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.ItemNumber"
                           placeholder="需要的物品的数量" style="width: 32rem;" />
                    <span>定价（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.price" placeholder="定价"
                           style="width: 32rem;" />
                    <span>结算方式（必填）</span>
                    <p-select [(ngModel)]="selectedRequirementForItemsMeanOfPayments"
                              [options]="RequirementForItemsMeanOfPayments"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <span>联系方式（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.contact" placeholder="联系方式"
                           style="width: 32rem;" />
                    <span>状态（必填）</span>
                    <p-select [(ngModel)]="selectedRequirementForItemsStatus" [options]="conditions"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="submitRequirementsForItems()"></p-button>
                    </div>
                    <div style="padding-top: 2.5rem;"></div>        <!-- 潜意识里面想到的2.5-->
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改人才需求" [(visible)]="showUpdateTalentsdemand1Window" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '60%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>招募职位（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.position" placeholder="物品的名字"
                           style="width: 32rem;">
                    <span>职位描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="newTalentsdemand1.RequirementDescription"
                              placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>需要人数（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.SurplusNumber"
                           placeholder="需要人数" style="width: 32rem;" />
                    <span>薪资（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.salary" placeholder="薪资"
                           style="width: 32rem;" />
                    <span>结算方式（必填）</span>
                    <p-select [(ngModel)]="selectedMeanOfPayments" [options]="meanOfPayments"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <span>联系方式（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newTalentsdemand1.contact" placeholder="联系方式"
                           style="width: 32rem;" />
                    <span>状态（必填）</span>
                    <p-select [(ngModel)]="selectedCondition" [options]="conditions"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="updateTalentsdemand()"></p-button>
                        <p-button label="取消" icon="pi pi-times" severity="warn"
                                  (click)="showUpdateTalentsdemand1Window = false"></p-button>
                    </div>
                    <div style="padding-top: 2.5rem;"></div>        <!-- 潜意识里面想到的2.5-->
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改添加物品需求" [(visible)]="showUpdateRequirementsForItemsWindow" modal="modal"
                  [responsive]="true"
                  [style]="{width: '38rem', height: '60%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>物品名（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.ItemName" placeholder="物品的名字"
                           style="width: 32rem;">
                    <span>需求描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="newRequirementForItems.RequirementDescription"
                              placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>需要物品数量（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.ItemNumber"
                           placeholder="需要的物品的数量" style="width: 32rem;" />
                    <span>定价（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.price" placeholder="定价"
                           style="width: 32rem;" />
                    <span>结算方式（必填）</span>
                    <p-select [(ngModel)]="selectedRequirementForItemsMeanOfPayments"
                              [options]="RequirementForItemsMeanOfPayments"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <span>联系方式（必填）</span>
                    <input pInputText type="text" [(ngModel)]="newRequirementForItems.contact" placeholder="联系方式"
                           style="width: 32rem;" />
                    <span>状态（必填）</span>
                    <p-select [(ngModel)]="selectedRequirementForItemsStatus" [options]="conditions"
                              optionLabel="label"
                              [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="updateRequirementForItems()"></p-button>
                        <p-button label="取消" icon="pi pi-times" severity="warn"
                                  (click)="showUpdateTalentsdemand1Window = false"></p-button>
                    </div>
                    <div style="padding-top: 2.5rem;"></div>        <!-- 潜意识里面想到的2.5-->
                </div>
            </div>
        </p-dialog>

        <p-dialog header="删除物品需求" [(visible)]="displayDeleteRequirementForItemsDialog" [modal]="true"
                  [style]="{ width: '350px' }">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除该物品需求</span>
            </div>
            <ng-template #footer>
                <p-button label="确定" icon="pi pi-check" (click)="deleteRequirementForItems()" class="p-button-text"
                          severity="danger" outlined></p-button>
                <p-button label="取消" icon="pi pi-times" (click)="displayDeleteRequirementForItemsDialog = false"
                          class="p-button-text" text></p-button>
            </ng-template>
        </p-dialog>

        <div class="flex flex-col items-center h-full w-full">
            <div class="card w-full flex flex-col">
                <div class="flex gap-4">
                    <img class="rounded" style="width: 7rem; height: 7rem; margin-left: 0.4rem;"
                         src="https://tvax4.sinaimg.cn/large/008pCFvqgy1hxx5523desj30bz0bz45a.jpg" alt="Avatar" />
                    <div class="flex flex-col gap-2">
                        <span class="font-semibold text-2xl">{{ data['teamName'] }}</span>
                        <span class="text-sx">{{ data['teamDescription'] }}</span>
                        <div style="padding-top: 0.6rem;"></div>
                        <div class="flex gap-2">
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['location'] && data['location'] !== 'None'">
                                <svg viewBox="0 0 16 16" version="1.1" aria-hidden="true" class="pi-fw">
                                    <path
                                        d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z"></path>
                                </svg>
                                <span class="text-sm">{{ data['location'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['location'] && data['location'] !== 'None'"></div>
                            <div class="flex items-center gap-1"
                                 *ngIf="data['theEmailOfTeam'] && data['theEmailOfTeam'] !== 'None'">
                                <i class="pi pi-fw pi-envelope" title="邮箱"></i>
                                <span class="text-base text-gray-400">{{ data['theEmailOfTeam'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['theEmailOfTeam'] && data['theEmailOfTeam'] !== 'None'"></div>
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['theWechatOfTeam'] && data['theWechatOfTeam'] !== 'None'">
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
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['theWechatOfTeam'] && data['theWechatOfTeam'] !== 'None'"></div>
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['thePhoneOfTeam'] && data['thePhoneOfTeam'] !== 'None'">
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
                        <p-tab [value]="1"
                               *ngIf="['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人', '剧务'].includes(data.permission)">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M4 21q-.825 0-1.412-.587T2 19V8q0-.825.588-1.412T4 6h4V4q0-.825.588-1.412T10 2h4q.825 0 1.413.588T16 4v2h4q.825 0 1.413.588T22 8v11q0 .825-.587 1.413T20 21zm0-2h16V8H4zm6-13h4V4h-4zM4 19V8z" />
                            </svg>
                            人才需求
                        </p-tab>
                        <p-tab [value]="2"
                               *ngIf="['出品人', '制片主任', '制片人', '剧组管理员', '副导演', '导演', '电影制片人', '剧务'].includes(data.permission)">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M11 19.425v-6.85L5 9.1v6.85zm2 0l6-3.475V9.1l-6 3.475zm-2 2.3L4 17.7q-.475-.275-.737-.725t-.263-1v-7.95q0-.55.263-1T4 6.3l7-4.025Q11.475 2 12 2t1 .275L20 6.3q.475.275.738.725t.262 1v7.95q0 .55-.262 1T20 17.7l-7 4.025Q12.525 22 12 22t-1-.275m5-13.2l1.925-1.1L12 4l-1.95 1.125zm-4 2.325l1.95-1.125L8.025 6.3l-1.95 1.125z" />
                            </svg>
                            物品需求
                        </p-tab>
                        <p-tab [value]="3" *ngIf="data.isAMemberOfTeam">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M4 20q-.825 0-1.412-.587T2 18V6q0-.825.588-1.412T4 4h16q.825 0 1.413.588T22 6v12q0 .825-.587 1.413T20 20zm8-7L4 8v10h16V8zm0-2l8-5H4zM4 8V6v12z" />
                            </svg>
                            邀请函
                        </p-tab>
                        <p-tab [value]="4" *ngIf="data.isAMemberOfTeam">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="m9.25 22l-.4-3.2q-.325-.125-.612-.3t-.563-.375L4.7 19.375l-2.75-4.75l2.575-1.95Q4.5 12.5 4.5 12.338v-.675q0-.163.025-.338L1.95 9.375l2.75-4.75l2.975 1.25q.275-.2.575-.375t.6-.3l.4-3.2h5.5l.4 3.2q.325.125.613.3t.562.375l2.975-1.25l2.75 4.75l-2.575 1.95q.025.175.025.338v.674q0 .163-.05.338l2.575 1.95l-2.75 4.75l-2.95-1.25q-.275.2-.575.375t-.6.3l-.4 3.2zm2.8-6.5q1.45 0 2.475-1.025T15.55 12t-1.025-2.475T12.05 8.5q-1.475 0-2.488 1.025T8.55 12t1.013 2.475T12.05 15.5" />
                            </svg>
                            团队信息
                        </p-tab>
                        <p-tab [value]="5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M10 12q-1.65 0-2.825-1.175T6 8t1.175-2.825T10 4t2.825 1.175T14 8t-1.175 2.825T10 12m-8 6v-.8q0-.825.425-1.55t1.175-1.1q1.45-.725 3-1.138T9.775 13q.425 0 .713.3t.287.725t-.288.713t-.712.287q-1.4 0-2.713.35T4.5 16.35q-.25.125-.375.35T4 17.2v.8h5.775q.425 0 .713.288t.287.712t-.288.713t-.712.287H4q-.825 0-1.412-.587T2 18m13.85 2.2l-.15-.7q-.3-.125-.562-.262T14.6 18.9l-.725.225q-.325.1-.637-.025t-.488-.4l-.2-.35q-.175-.3-.125-.65t.325-.575l.55-.475q-.05-.35-.05-.65t.05-.65l-.55-.475q-.275-.225-.325-.563t.125-.637l.225-.375q.175-.275.475-.4t.625-.025l.725.225q.275-.2.538-.338t.562-.262l.15-.725q.075-.35.338-.562T16.8 11h.4q.35 0 .613.225t.337.575l.15.7q.3.125.562.275t.538.375l.675-.225q.35-.125.675 0t.5.425l.2.35q.175.3.125.65t-.325.575l-.55.475q.05.3.05.625t-.05.625l.55.475q.275.225.325.563t-.125.637l-.225.375q-.175.275-.475.4t-.625.025L19.4 18.9q-.275.2-.538.337t-.562.263l-.15.725q-.075.35-.337.563T17.2 21h-.4q-.35 0-.612-.225t-.338-.575M17 18q.825 0 1.413-.587T19 16t-.587-1.412T17 14t-1.412.588T15 16t.588 1.413T17 18m-7-8q.825 0 1.413-.587T12 8t-.587-1.412T10 6t-1.412.588T8 8t.588 1.413T10 10m.3 8" />
                            </svg>
                            与我相关
                        </p-tab>
                        <p-tab [value]="6" *ngIf="data.isAMemberOfTeam">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M6 2c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8.83c0-.53-.21-1.04-.59-1.41l-4.83-4.83c-.37-.38-.88-.59-1.41-.59zm7 6V3.5L18.5 9H14c-.55 0-1-.45-1-1" />
                            </svg>
                            剧组资质
                        </p-tab>
                        <p-tab [value]="7">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                                <path fill="currentColor"
                                      d="M8 19q-.425 0-.712-.288T7 18t.288-.712T8 17h6.1q1.575 0 2.738-1T18 13.5T16.838 11T14.1 10H7.8l1.9 1.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275L4.7 9.7q-.15-.15-.213-.325T4.426 9t.063-.375T4.7 8.3l3.6-3.6q.275-.275.7-.275t.7.275t.275.7t-.275.7L7.8 8h6.3q2.425 0 4.163 1.575T20 13.5t-1.737 3.925T14.1 19z" />
                            </svg>
                            回到前台
                        </p-tab>
                    </p-tablist>
                </p-tabs>
                <div style="padding-top: 2rem;"></div>
                <div class="flex flex-col w-full items-center">
                    <div *ngIf="selectedTab === 1" class="w-full">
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
                                    <button pButton label="添加人才需求" class="p-button-outlined mb-2"
                                            icon="pi pi-plus"
                                            (click)="initAddTalentsdemand1()"></button>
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
                                    <th style="min-width: 2rem">
                                        <div class="flex justify-between items-center">
                                            操作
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
                                    <td>
                                        <div class="flex gap-2">
                                            <!-- -->
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" [outlined]="true"
                                                      (click)="initEditTalentsdemand1Window(talentsdemand1.id)"></p-button>
                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                      severity="danger" [outlined]="true"
                                                      (click)="initDeleteTalentsdemand1Window(talentsdemand1.id)"></p-button>
                                        </div>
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

                    <div *ngIf="selectedTab === 2" class="w-full">
                        <p-table
                            #dt1
                            [value]="RequirementsForItems"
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
                                    <button pButton label="添加物品需求" class="p-button-outlined mb-2"
                                            icon="pi pi-plus"
                                            (click)="initAddRequirementsForItems()"></button>
                                    <div style="padding-left: 0.5rem;"></div>
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text"
                                               (input)="onGlobalFilterRequirementsForItems($event)"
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
                                    <th style="min-width: 2rem">
                                        <div class="flex justify-between items-center">
                                            操作
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-RequirementForItems>
                                <tr>
                                    <td>
                                        {{ RequirementForItems.ItemName }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.ItemNumber }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.price }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.MeansOfPayments }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.RequirementDescription }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.contact }}
                                    </td>
                                    <td>
                                        {{ RequirementForItems.Status }}
                                    </td>
                                    <td>
                                        <div class="flex gap-2">
                                            <!-- -->
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" [outlined]="true"
                                                      (click)="initEditRequirementForItemsWindow(RequirementForItems.id)"></p-button>
                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                      severity="danger" [outlined]="true"
                                                      (click)="initDeleteRequirementForItemsWindow(RequirementForItems.id)"></p-button>
                                        </div>
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">暂时没有发布相关的物品需求</td>
                                </tr>
                            </ng-template>
                            <ng-template #loadingbody>
                                <tr>
                                    <td colspan="8">Loading demand data. Please wait.</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>

                    <div *ngIf="selectedTab === 3" class="w-full">
                        <p-table
                            #dt1
                            [value]="invitations"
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
                                    <p-iconfield iconPosition="left" class="ml-auto">
                                        <p-inputicon>
                                            <i class="pi pi-search"></i>
                                        </p-inputicon>
                                        <input pInputText type="text"
                                               (input)="onGlobalFilterInvitations($event)"
                                               placeholder="请输入关键字" />
                                    </p-iconfield>
                                </div>
                            </ng-template>
                            <ng-template #header>
                                <tr>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            用户名
                                        </div>
                                    </th>
                                    <th style="min-width: 6rem">
                                        <div class="flex justify-between items-center">
                                            职位
                                        </div>
                                    </th>
                                    <th style="min-width: 10em">
                                        <div class="flex justify-between items-center">
                                            发送时间
                                        </div>
                                    </th>
                                    <th style="min-width: 10rem">
                                        <div class="flex justify-between items-center">
                                            结束时间
                                        </div>
                                    </th>
                                    <th style="min-width: 6em">
                                        <div class="flex justify-between items-center">
                                            邀请函状态
                                        </div>
                                    </th>
                                    <th style="min-width: 2rem">
                                        <div class="flex justify-between items-center">
                                            操作
                                        </div>
                                    </th>
                                </tr>
                            </ng-template>
                            <ng-template #body let-invitation>
                                <tr>
                                    <td>
                                        {{ invitation.receiverName }}
                                    </td>
                                    <td>
                                        {{ invitation.permissionName }}
                                    </td>
                                    <td>
                                        {{ invitation.sendTime }}
                                    </td>
                                    <td>
                                        {{ invitation.expireTime }}
                                    </td>
                                    <td>
                                        {{ invitation.status }}
                                    </td>
                                    <td>
                                        <div class="flex gap-2">
                                            <!-- -->
                                            <p-button icon="pi pi-trash" styleClass="h-full"
                                                      severity="primary" [outlined]="true"
                                                      (click)="cancelInvitation(invitation.InvitationHashId)"></p-button>
                                        </div>
                                    </td>
                                </tr>
                            </ng-template>
                            <ng-template #emptymessage>
                                <tr>
                                    <td colspan="8">暂时没有发布相关的邀请函</td>
                                </tr>
                            </ng-template>
                            <ng-template #loadingbody>
                                <tr>
                                    <td colspan="8">Loading demand data. Please wait.</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </div>

                    <div *ngIf="selectedTab === 4" class="w-full flex flex-col gap-4">
                        <div class="p-6 w-full flex flex-col gap-2">
                            <span class="font-semibold text-xl">团队信息</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <div class="flex gap-4 flex-col w-full">
                                <span class="font-semibold text-base">名称</span>
                                <input pInputText [(ngModel)]="data['teamName']" style="width: 52%" />
                                <span class="font-semibold text-base">描述</span>
                                <input pInputText [(ngModel)]="data['teamDescription']" style="width: 52%" />
                                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
                            </div>
                        </div>
                        <div class="p-6 w-full flex flex-col gap-2">
                            <span class="font-semibold text-xl">联系方式</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <div class="flex gap-4 flex-col w-full">
                                <span class="font-semibold text-base">联系邮箱</span>
                                <input pInputText [(ngModel)]="data['theEmailOfTeam']" style="width: 52%" />
                                <span class="font-semibold text-base">联系电话</span>
                                <input pInputText [(ngModel)]="data['thePhoneOfTeam']" style="width: 52%" />
                                <span class="font-semibold text-base">联系微信</span>
                                <input pInputText [(ngModel)]="data['theWechatOfTeam']" style="width: 52%" />
                                <span class="font-semibold text-base">位置</span>
                                <input pInputText [(ngModel)]="data['location']" style="width: 52%" />
                                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
                            </div>
                        </div>
                        <div class="p-6 w-full flex flex-col gap-2">
                            <span class="font-semibold text-xl">团队标志</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <div class="flex gap-4 flex-col w-full">
                                <span class="font-semibold text-base">Logo</span>
                                <input pInputText [(ngModel)]="data['teamAvatar']" [style]="{width: '52%'}" />
                                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
                            </div>
                        </div>
                        <div class="p-6 w-full flex flex-col gap-4">
                            <span class="font-semibold text-xl">团队介绍</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <span class="text-base">请用<a
                                href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入您的团队介绍
                            </span>
                            <span class="text-base">如果您觉得这很不方便，可以直接输入，对于分段要用两个空行分开</span>
                            <div class="flex">
                                <div class="auto-resize-div">
                                    <textarea pInputTextarea type="text" [(ngModel)]="teamIntro"
                                              placeholder="请写上团队介绍"
                                              style="width: 100%; height: 100%;"
                                              (ngModelChange)="transformIntroduce()"></textarea>
                                </div>
                                <div style="width: 1em"></div>
                                <div class="auto-resize-div" [innerHTML]="ViewTeamIntroduce"></div>
                            </div>
                            <div class="flex gap-4">
                                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
                            </div>
                        </div>
                        <div class="p-6 w-full flex flex-col gap-4">
                            <span class="font-semibold text-xl text-orange-700">危险区</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <span class="text-base">解散团队操作不可逆，请谨慎操作</span>
                            <p-button label="解散剧组" icon="pi pi-trash" (click)="displayDeleteTeamDialog = true"
                                      severity="danger"></p-button>
                        </div>
                    </div>

                    <div *ngIf="selectedTab === 5" class="w-full flex flex-col gap-4">
                        <div class="p-6 w-full flex flex-col gap-4">
                            <span class="font-semibold text-xl">隐私设置</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <span class="text-base">所谓隐私设置，就是你在团队中的信息等是否对团队之外的人员可见</span>
                            <div class="flex gap-3 w-full">
                                <p-checkbox id="checkOption1" name="option" value="Chicago" [binary]="true"
                                            (onChange)="onVisibilityChange($event)" [(ngModel)]="switchValue" />
                                <div class="flex flex-col gap-2">
                                    <span class="font-semibold text-base">公开自己在团队的身份</span>
                                    <span class="text-sm">开启后，团队之外的人员也可以看到你在团队的身份</span>
                                </div>
                            </div>
                        </div>
                        <div class="p-6 w-full flex flex-col gap-4">
                            <span class="font-semibold text-xl text-orange-700">危险区</span>
                            <div class="w-full border-b border-surface h-1/6"></div>
                            <span class="text-base">退出团队操作不可逆，请谨慎操作</span>
                            <p-button label="退出团队" (click)="displayExitTeamDialog = true"
                                      severity="danger"></p-button>
                        </div>
                    </div>

                    <div *ngIf="selectedTab === 6" class="w-full flex flex-col gap-3">
                        <span class="font-semibold text-xl">申请表状态</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <p-tag value="未提交" severity="info" *ngIf="status === '未提交' || !status || status === ''"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="审核中" severity="warn" *ngIf="status === '审核中' || status === '等待审核'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="已通过" severity="success" *ngIf="status === '通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="未通过" severity="danger" *ngIf="status === '不通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <div></div>
                        <span class="font-semibold text-xl">基础信息（请到团队信息中修改）</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <!-- 分为两栏，用于显示团队的基本信息，团队名称、团队描述、联系邮箱、联系电话、联系微信、位置、团队标志 -->
                        <div class="grid grid-cols-2 gap-4">
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">团队名称</span>
                                <p>{{ data['teamName'] }}</p>
                                <span class="font-semibold text-base">团队描述</span>
                                <p>{{ data['teamDescription'] }}</p>
                                <span class="font-semibold text-base">联系邮箱</span>
                                <p>{{ data['theEmailOfTeam'] }}</p>
                                <span class="font-semibold text-base">联系电话</span>
                                <p>{{ data['thePhoneOfTeam'] }}</p>
                            </div>
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">联系微信</span>
                                <p>{{ data['theWechatOfTeam'] }}</p>
                                <span class="font-semibold text-base">位置</span>
                                <p>{{ data['location'] }}</p>
                                <span class="font-semibold text-base">团队标志</span>
                                <p>{{ data['teamAvatar'] }}</p>
                            </div>
                        </div>
                        <div></div>
                        <span class="font-semibold text-xl">代表作</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onRepresentativesEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div></div>
                        <span class="font-semibold text-xl">团队历史</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onThisTeamHistoryEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div></div>
                        <span class="font-semibold text-xl">团队的媒体</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onThisTeamMediaEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div class="flex gap-4" *ngIf="status === '未提交' || !status || status === '' || status === '不通过' || status === '等待审核'">
                            <p-button label="提交" icon="pi pi-check" (click)="submitTeamApplication()" outlined severity="success"></p-button>
                            <p-button label="保存" icon="pi pi-save" (click)="saveTeamApplication()" outlined severity="secondary"></p-button>
                            <p-button label="清空" icon="pi pi-times" outlined severity="danger" (click)="clearTeamApplication()"></p-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class teamManagement implements OnInit {

    @ViewChild('filter') filter!: ElementRef;

    teamId: string = '';
    teamIntro: string = '请写上团队介绍';
    status: any;
    ViewTeamIntroduce: any;

    selectedTab = 1;
    showUpdateRequirementsForItemsWindow: boolean = false;
    talentsdemand1: TalentsDemand[] = [];
    originalTalentsdemand1: TalentsDemand[] = [];
    displayDeleteTeamDialog = false;
    newTalentsdemand1: TalentsDemand = {};
    displayExitTeamDialog: boolean = false;
    representatives: any[] = [];
    statuses: any[] = [];
    activityValues: number[] = [0, 100];
    loading: boolean = false;
    isAMemberOfTeam: boolean = false;
    showTalentsdemand1Window: boolean = false;
    layout: 'list' | 'grid' = 'list';
    meanOfPayments: { label: string, value: number }[] = [{ label: '元/天', value: 1 }, { label: '元/部', value: 2 }];
    selectedMeanOfPayments: { label: string, value: number } = { label: '元/天', value: 1 };
    displayDeleteTalentsdemandDialog: boolean = false;
    selectedToDeleteTalentsdemandId: any;
    selectToUpdatetalentsdemandId: any;
    selectedCondition: { label: string, value: number } = { label: '未开始', value: 1 };
    // 1为未开始，2为进行中，3为已结束
    conditions: { label: string, value: number }[] = [{ label: '未开始', value: 1 }, {
        label: '进行中',
        value: 2
    }, { label: '已结束', value: 3 }];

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
        'teamAvatar': 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg',
        'teamDescription': '一个神奇的团队',
        'teamName': '神奇的团队',
        'theEmailOfTeam': '23',
        'thePhoneOfTeam': '23',
        'location': null,
        'theWechatOfTeam': null,
        'teamIntroduce': '<p>一个神奇的团队</p>',
        'isAMemberOfTeam': false
    };
    showUpdateTalentsdemand1Window: boolean;
    onRepresentativesEditor: any;
    switchValue: any;
    quillConfig = {
        toolbar: [
            ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
            ['blockquote', 'code-block'],
            [{ 'header': 1 }, { 'header': 2 }],               // custom button values
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            //[{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript
            //[{ 'indent': '-1'}, { 'indent': '+1' }],          // outdent/indent
            //[{ 'direction': 'rtl' }],                         // text directio
            [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
            [{ 'font': [] }],
            //[{ 'align': [] }],
            ['clean']                                         // remove formatting button
            // ['link', 'image', 'video']                         // link and image, video
        ],
        styles: {
            'ql-editor': {
                'font-size': '15px' // 设置默认字体大小
            }
        },
        keyboard: {
            bindings: {
                handleEnter: {
                    key: 13,
                    handler: function(range, context) {
                        const quill = this.quill;
                        const currentFormat = quill.getFormat(range.index);
                        quill.insertText(range.index, '\n', currentFormat);
                        quill.setSelection(range.index + 1);
                        return false;
                    }
                }
            }
        }
    };
    RequirementsForItems: RequirementsForItems[];
    originalRequirementsForItems: RequirementsForItems[];
    showRequirementsForItemsWindow: boolean = false;
    newRequirementForItems: RequirementsForItems = {};
    selectedRequirementForItemsStatus: { label: string, value: number } = { label: '未开始', value: 1 };
    selectedRequirementForItemsMeanOfPayments: { label: string, value: number } = { label: '元/天', value: 1 };
    RequirementForItemsMeanOfPayments: { label: string, value: number }[] = [{
        label: '元/天',
        value: 1
    }, { label: '元/月', value: 2 }];
    displayDeleteRequirementForItemsDialog: boolean = false;
    selectedRequirementForItems: any;
    invitations: invitation[];
    originalInvitations: invitation[];
    onThisTeamHistoryEditor: any;
    onThisTeamMediaEditor: any;
    RepresentativeWorksOfTeam: any;
    theHistoryOfTheTeam: any;
    SocialMediaOfTheTeam: any;

    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(event: Event) {
        this.talentsdemand1 = this.originalTalentsdemand1.filter((talentsdemand1) => {
            return talentsdemand1.position.toLowerCase().includes((event.target as HTMLInputElement).value.toLowerCase());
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

    onTabChange($event: MouseEvent) {
        if (this.selectedTab === 7) {
            window.location.href = '/details/teamDetails?teamid=' + this.teamId;
        } else if (this.selectedTab === 1) {
            this.loadTalentsdemand1();
        } else if (this.selectedTab === 5) {
            fetch(ApiService.getApiUrl() + '/api/team/teamMember/getShowYouInThisTeam?teamId=' + this.teamId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.switchValue = data.data === 1 ? true : false;
                } else {
                    this.showErrorViaToast('获取成员信息失败', data.message);
                }
            });
        } else if (this.selectedTab === 3) {
            this.loadInvitations();
        } else if (this.selectedTab === 2) {
            this.loadRequirementsForItems();
        } else if( this.selectedTab === 6) {
            this.loadTeamApplication();
        }
    }

    constructor(private route: ActivatedRoute, private service: MessageService, private titleService: Title) {
    }

    loadInvitations() {
        fetch(ApiService.getApiUrl() + '/api/team/invitation/list?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.invitations = data.invitations;
                this.originalInvitations = data.invitations;
            } else {
                this.showErrorViaToast('获取邀请信息失败', data.message);
            }
        });
    }

    ngOnInit() {
        this.selectedTab = 5;
        this.route.queryParams.subscribe(params => {
            this.teamId = params['teamid'];
            if (this.teamId === '' || this.teamId === undefined) {
                window.location.href = '/teams/list';
            }
        });
        fetch(ApiService.getApiUrl() + '/api/team/teamInfo?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.data = data.teamInfo;
                if (!this.data['isAMemberOfTeam']) {
                    this.selectedTab = 4;
                } else {
                    this.selectedTab = 1;
                    this.loadTalentsdemand1();
                    this.loadRequirementsForItems();
                    // this.loadInvitations();
                }
                this.titleService.setTitle('剧组管理 - ' + this.data['teamName']);
            } else {
                this.showWarnViaToast('获取剧组信息失败', data.message);
            }
        });
        fetch(ApiService.getApiUrl() + '/api/team/teamMember/getShowYouInThisTeam?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.switchValue = data.data === 1 ? true : false;
            } else {
                this.showErrorViaToast('获取成员信息失败', data.message);
            }
        });
        this.transformIntroduce();
    }

    loadTalentsdemand1() {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.talentsdemand1 = data.data;
                this.originalTalentsdemand1 = data.data;
            }
        });
    }

    loadRequirementsForItems() {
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

    transformIntroduce() {
        this.ViewTeamIntroduce = parseMarkdown(this.teamIntro);
    }

    saveIntroduce() {
        let base64Introduce = Base64.encodeBase64(this.teamIntro);
        fetch(ApiService.getApiUrl() + '/api/team/saveTeamInfo?teamId=' + this.teamId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamName: this.data['teamName'],
                teamDescription: this.data['teamDescription'],
                theEmailOfTeam: this.data['theEmailOfTeam'],
                thePhoneOfTeam: this.data['thePhoneOfTeam'],
                theWechatOfTeam: this.data['theWechatOfTeam'],
                location: this.data['location'],
                teamAvatar: this.data['teamAvatar'],
                teamIntroduce: base64Introduce
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('保存成功', '现在，您的剧组相关信息已经更新');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    deleteTeam() {
        fetch(ApiService.getApiUrl() + '/api/teams/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('解散成功', '您的剧组已经解散');
                timeout(1000);
                window.location.href = '/teams/list';
            } else {
                this.showErrorViaToast('解散失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('解散失败', '请检查网络连接');
        });
    }

    exitTeam() {
        fetch(ApiService.getApiUrl() + '/api/team/members/exit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('退出成功', '您已经退出了剧组');
                timeout(1000);
                window.location.href = '/teams/list';
            } else {
                this.showErrorViaToast('退出失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('退出失败', '请检查网络连接');
        });
    }

    initAddTalentsdemand1() {
        this.newTalentsdemand1 = {};
        this.showTalentsdemand1Window = true;
    }

    submitTalentsdemand() {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team/add?teamId=' + this.teamId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId,
                position: this.newTalentsdemand1.position,
                SurplusNumber: this.newTalentsdemand1.SurplusNumber,
                condition: this.selectedCondition?.value,
                salary: this.newTalentsdemand1.salary,
                MeansOfPayments: this.selectedMeanOfPayments?.value,
                RequirementDescription: this.newTalentsdemand1.RequirementDescription,
                contact: this.newTalentsdemand1.contact
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('添加成功', '您的需求已经添加');
                this.showTalentsdemand1Window = false;
                this.loadTalentsdemand1();
            } else {
                this.showErrorViaToast('添加失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('添加失败', '请检查网络连接');
        });
    }

    getTalentsdemand1(id) {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team/getTalentsdemand?teamId=' + this.teamId + '&id=' + id, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.newTalentsdemand1 = data.data;
                this.selectedCondition = { 'label': data.data.condition, 'value': data.data.conditionValue };
                this.selectedMeanOfPayments = {
                    'label': data.data.MeansOfPayments,
                    'value': data.data.MeansOfPaymentsValue
                };
            } else {
                this.showErrorViaToast('获取失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取失败', '请检查网络连接');
        });
    }

    initEditTalentsdemand1Window(id) {
        this.getTalentsdemand1(id);
        this.showUpdateTalentsdemand1Window = true;
        this.selectToUpdatetalentsdemandId = id;
    }

    submitTeamApplication() {
        fetch(ApiService.getApiUrl() + '/api/team/application/update?teamId=' + this.teamId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                RepresentativeWorksOfTeam: this.onRepresentativesEditor.root.innerHTML,
                SocialMediaOfTheTeam: this.onThisTeamMediaEditor.root.innerHTML,
                theHistoryOfTheTeam: this.onThisTeamHistoryEditor.root.innerHTML
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('提交成功', '您的申请表已经提交');
                this.loadTeamApplication();
            } else {
                this.showErrorViaToast('提交失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('提交失败', '请检查网络连接');
        });
    }

    saveTeamApplication() {
        fetch(ApiService.getApiUrl() + '/api/team/application/save?teamId=' + this.teamId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                RepresentativeWorksOfTeam: this.onRepresentativesEditor.root.innerHTML,
                SocialMediaOfTheTeam: this.onThisTeamMediaEditor.root.innerHTML,
                theHistoryOfTheTeam: this.onThisTeamHistoryEditor.root.innerHTML
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('保存成功', '您的申请表已经保存');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', '请检查网络连接');
        });
    }

    clearTeamApplication() {
        this.onRepresentativesEditor.root.innerHTML = '';
        this.onThisTeamHistoryEditor.root.innerHTML = '';
        this.onThisTeamMediaEditor.root.innerHTML = '';
        this.showSuccessViaToast('清空成功', '您的申请表已经清空');
    }

    updateTalentsdemand() {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team/update?teamId=' + this.teamId + '&id=' + this.selectToUpdatetalentsdemandId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                teamId: this.teamId,
                position: this.newTalentsdemand1.position,
                SurplusNumber: this.newTalentsdemand1.SurplusNumber,
                condition: this.selectedCondition?.value,
                salary: this.newTalentsdemand1.salary,
                MeansOfPayments: this.selectedMeanOfPayments?.value,
                RequirementDescription: this.newTalentsdemand1.RequirementDescription,
                contact: this.newTalentsdemand1.contact
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('修改成功', '您的需求已经修改');
                this.showUpdateTalentsdemand1Window = false;
                this.loadTalentsdemand1();
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '请检查网络连接');
        });
    }

    deleteTalentsdemand() {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team/delete?teamId=' + this.teamId + '&id=' + this.selectedToDeleteTalentsdemandId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '您的需求已经删除');
                this.displayDeleteTalentsdemandDialog = false;
                this.loadTalentsdemand1();
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', '请检查网络连接');
        });
    }

    initDeleteTalentsdemand1Window(id) {
        this.selectedToDeleteTalentsdemandId = id;
        this.displayDeleteTalentsdemandDialog = true;
    }

    onVisibilityChange($event: CheckboxChangeEvent) {
        console.log($event.checked);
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

    loadTeamApplication() {
        fetch(ApiService.getApiUrl() + '/api/team/application/get?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.status = data.data.ApplicationStatus;
                this.theHistoryOfTheTeam = data.data.theHistoryOfTheTeam;
                this.RepresentativeWorksOfTeam = data.data.RepresentativeWorksOfTeam;
                this.SocialMediaOfTheTeam = data.data.SocialMediaOfTheTeam;
                this.onRepresentativesEditor.root.innerHTML = data.data.RepresentativeWorksOfTeam;
                this.onThisTeamHistoryEditor.root.innerHTML = data.data.theHistoryOfTheTeam;
                this.onThisTeamMediaEditor.root.innerHTML = data.data.SocialMediaOfTheTeam;
            } else {
                this.showErrorViaToast('获取申请状态失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取申请状态失败', '请检查网络连接');
        });
    }

    onRepresentativesEditorCreated(editor: Quill) {
        this.onRepresentativesEditor = editor;
        const style = document.createElement('style');
        style.innerHTML = `
            .ql-editor {
                font-size: 15px; /* 设置默认字体大小 */
            }
        `;
        document.head.appendChild(style);
    }

    onThisTeamHistoryEditorCreated(editor: Quill) {
        this.onThisTeamHistoryEditor = editor;
        const style = document.createElement('style');
        style.innerHTML = `
            .ql-editor {
                font-size: 15px; /* 设置默认字体大小 */
            }
        `;
        document.head.appendChild(style);
    }

    onThisTeamMediaEditorCreated(editor: Quill) {
        this.onThisTeamMediaEditor = editor;
        const style = document.createElement('style');
        style.innerHTML = `
            .ql-editor {
                font-size: 15px; /* 设置默认字体大小 */
            }
        `;
        document.head.appendChild(style);
    }

    initDeleteRequirementForItemsWindow(id) {
        this.displayDeleteRequirementForItemsDialog = true;
        this.selectedRequirementForItems = id;
    }

    getRequirementForItems(id) {
        fetch(ApiService.getApiUrl() + '/api/team/requirementsforitems/getRequirementsforitems?teamId=' + this.teamId + '&id=' + id, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.newRequirementForItems = data.data;
                this.selectedRequirementForItemsStatus = {
                    'label': data.data.statusValue,
                    'value': Number(data.data.status)
                };
                this.selectedRequirementForItemsMeanOfPayments = {
                    'label': data.data.MeansOfPayments,
                    'value': Number(data.data.MeansOfPaymentsValue)
                };
            } else {
                this.showErrorViaToast('获取失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取失败', '请检查网络连接');
        });
    }

    initEditRequirementForItemsWindow(id) {
        this.showUpdateRequirementsForItemsWindow = true;
        this.getRequirementForItems(id);
        this.selectedRequirementForItems = id;
    }

    initAddRequirementsForItems() {
        this.newRequirementForItems = {};
        this.showRequirementsForItemsWindow = true;
    }

    updateRequirementForItems() {
        fetch(ApiService.getApiUrl() + '/api/team/requirementsforitems/update?teamId=' + this.teamId + '&id=' + this.selectedRequirementForItems, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                ItemName: this.newRequirementForItems.ItemName,
                ItemNumber: this.newRequirementForItems.ItemNumber,
                price: this.newRequirementForItems.price,
                MeansOfPayments: this.selectedRequirementForItemsMeanOfPayments.value,
                RequirementDescription: this.newRequirementForItems.RequirementDescription,
                contact: this.newRequirementForItems.contact,
                Status: this.selectedRequirementForItemsStatus.value
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('修改成功', '您的需求已经修改');
                this.showUpdateRequirementsForItemsWindow = false;
                this.loadRequirementsForItems();
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '请检查网络连接');
        });
    }

    onGlobalFilterRequirementsForItems(event: Event) {
        this.RequirementsForItems = this.originalRequirementsForItems.filter((RequirementsForItems) => {
            return RequirementsForItems.ItemName.toLowerCase().includes((event.target as HTMLInputElement).value.toLowerCase());
        });
    }

    submitRequirementsForItems() {
        fetch(ApiService.getApiUrl() + '/api/team/requirementsforitems/add?teamId=' + this.teamId, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                ItemName: this.newRequirementForItems.ItemName,
                ItemNumber: this.newRequirementForItems.ItemNumber,
                price: this.newRequirementForItems.price,
                MeansOfPayments: this.selectedRequirementForItemsMeanOfPayments.value,
                RequirementDescription: this.newRequirementForItems.RequirementDescription,
                contact: this.newRequirementForItems.contact,
                Status: this.selectedRequirementForItemsStatus.value
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('添加成功', '您的需求已经添加');
                this.showRequirementsForItemsWindow = false;
                this.loadRequirementsForItems();
            } else {
                this.showErrorViaToast('添加失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('添加失败', '请检查网络连接');
        });
    }

    deleteRequirementForItems() {
        fetch(ApiService.getApiUrl() + '/api/team/requirementsforitems/delete?teamId=' + this.teamId + '&id=' + this.selectedRequirementForItems, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '您的需求已经删除');
                this.displayDeleteRequirementForItemsDialog = false;
                this.loadRequirementsForItems();
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', '请检查网络连接');
        });
    }

    cancelInvitation(id) {
        fetch(ApiService.getApiUrl() + '/api/team/invitation/cancel?teamId=' + this.teamId + '&InvitationHashId=' + id, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('取消成功', '邀请已经取消');
                this.loadInvitations();
            } else {
                this.showErrorViaToast('取消失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('取消失败', '请检查网络连接');
        });
    }

    onGlobalFilterInvitations($event: Event) {
        this.invitations = this.originalInvitations.filter((invitation) => {
            return invitation.receiverName.toLowerCase().includes(($event.target as HTMLInputElement).value.toLowerCase());
        });
    }
}
