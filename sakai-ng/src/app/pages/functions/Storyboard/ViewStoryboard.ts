import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { NgClass, NgForOf } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { Toolbar } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { Customer } from '../../service/customer.service';
import { Title } from '@angular/platform-browser';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-view-storyline',
    standalone: true,
    imports: [
        Button,
        Dialog,
        IconField,
        InputIcon,
        InputText,
        InputTextarea,
        NgForOf,
        ReactiveFormsModule,
        TableModule,
        ToastModule,
        Toolbar,
        NgClass,
        RouterLink,
        FormsModule
    ],
    template: `
        <p-toast />

        <p-dialog header="故事线信息" [(visible)]="showStoryboardWindow" modal="modal" [responsive]="true"
                  [style]="{width: '40%', height: '40%'}">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <textarea pInputTextarea type="text" [(ngModel)]="storyboardInfo" placeholder=""
                              style="height: 10rem; width: 35rem;"></textarea>
                </div>
                <div class="flex gap-4">
                    <p-button label="保存" icon="pi pi-check" (click)="showStoryboardWindow = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="添加分镜" [(visible)]="addStoryboardNodeWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span>镜号</span>
                <input pInputText type="text" placeholder="请输入镜号" />
                <span>镜头运动</span>
                <input pInputText type="text" placeholder="请输入镜头运动" />
                <span>镜头景别</span>
                <input pInputText type="text" placeholder="请输入镜头景别" />
                <span>时长（hh:mm:ss）</span>
                <input pInputText type="text" placeholder="请输入时长" />
                <span>音乐音响</span>
                <input pInputText type="text" placeholder="请输入音乐音响" />
                <span>画面内容描述</span>
                <input pInputText type="text" placeholder="请输入画面内容描述" />
                <span>人声</span>
                <input pInputText type="text" placeholder="请输入人声" />
                <span>视频url</span>
                <input pInputText type="text" placeholder="请输入视频url" />
                <span>它的前一个镜头</span>
                <select pInputText type="text" placeholder="请输入它的前一个镜头">
                    <option *ngFor="let item of storyboardNodeList"
                            [value]="item.storyboardNodeId">{{ item.ShotNumber }}
                    </option>
                </select>
                <span>前一个镜头相关的描述</span>
                <textarea pInputTextarea type="text" placeholder="请输入前一个镜头相关的描述"
                          style="height: 10rem;" [(ngModel)]="DescriptionOfTheShots" disabled></textarea>
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="addStoryboardNodeWindowDisplay = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <div class="card flex flex-col gap-4">
            <p-toolbar>
                <ng-template #start>
                    <p-button icon="pi pi-fw pi-list" class="mr-2" severity="secondary" text
                              [routerLink]="['/dashboard/StoryboardList']"
                              title="返回到分镜表列表" />
                    <p-button icon="pi pi-fw pi-home" class="mr-2" severity="secondary" text
                              [routerLink]="['/dashboard']"
                              title="返回到用户面板" />
                </ng-template>

                <ng-template #center>
                    <p-iconfield>
                        <p-inputicon>
                            <i class="pi pi-search"></i>
                        </p-inputicon>
                        <input pInputText placeholder="Search" />
                    </p-iconfield>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="showStoryboardWindow = true" title="分镜表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除" />
                    <p-button icon="pi pi-fw pi-pencil" class="mr-2" severity="secondary" text title="编辑"
                              [routerLink]="['/functions/editStoryboard']" [queryParams]="{ id: storyboardId }" />
                    <p-button icon="pi pi-check" class="mr-2" severity="secondary" text title="保存" />
                </ng-template>
            </p-toolbar>

            <p-table [value]="customers2" [scrollable]="true" scrollHeight="400px" styleClass="mt-4">
                <ng-template #header>
                    <tr>
                        <th style="min-width:16rem" pFrozenColumn class="font-bold">分镜结点自身的id</th>
                        <th style="min-width:8rem">视频url</th>
                        <th style="min-width:8rem">镜号</th>
                        <th style="min-width:10rem">镜头移动</th>
                        <th style="min-width:10rem">镜头景别</th>
                        <th style="min-width:8rem">时长</th>
                        <th style="min-width:10rem">音乐音响</th>
                        <th style="min-width:10rem">画面内容描述</th>
                        <th style="min-width:10rem">人声</th>
                    </tr>
                </ng-template>
                <ng-template #body let-customer>
                    <tr>
                        <td pFrozenColumn class="font-bold">{{ customer.name }}</td>
                        <td style="min-width:100px">{{ customer.id }}</td>
                        <td>{{ customer.country.name }}</td>
                        <td>{{ customer.date }}</td>
                        <td>{{ customer.company }}</td>
                        <td>{{ customer.status }}</td>
                        <td>{{ customer.activity }}</td>
                        <td>{{ customer.representative.name }}</td>
                        <td alignFrozen="right" pFrozenColumn [frozen]="balanceFrozen"
                            [ngClass]="{ 'font-bold': balanceFrozen }">
                            {{ formatCurrency(customer.balance) }}
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `,
    providers: [MessageService]
})
export class ViewStoryboard implements OnInit {
    showStoryboardWindow: boolean = false;
    storyboardInfo: string = '';
    storyboardId: string | null = null;
    addStoryboardNodeWindowDisplay: boolean = false;
    storyboardNodeList: any[] = [];
    DescriptionOfTheShots: string = '';
    customers2: Customer[] = [];
    balanceFrozen: boolean = false;

    formatCurrency(value: number) {
        return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    }

    constructor(private titleService: Title, private route: ActivatedRoute, private service: MessageService) {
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

    ngOnInit(): void {
        this.storyboardId = this.route.snapshot.queryParams['id'];
        fetch('http://127.0.0.1:5000/api/storyboard/user/storyboardInfo?storyboardId=' + this.storyboardId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => {
            if (response.status == 200) {
                return response.json();
            } else {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                return { status: 'error' };
            }
        }).then(data => {
            if (data.status == 'success') {
                this.titleService.setTitle('正在浏览分镜表：' + data.data.name + ' - Storyline');
            } else {
                this.titleService.setTitle('好像出了点问题 - Storyline');
            }
        });

    }

    private initAddStoryboardNodeWindow() {
        fetch('http://127.0.0.1:5000/api/storyboard/user/getStoryboardNode?storyboardId=' + this.storyboardId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboardNodeList = data.data;
            if (this.storyboardNodeList.length == 0) {
                this.storyboardNodeList = [{ storyboardNodeId: -1, ShotNumber: '-1' }];
                this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
            }
        });
    }
}
