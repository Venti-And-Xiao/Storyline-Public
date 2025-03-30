import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { Button } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { InputTextarea } from 'primeng/inputtextarea';
import { NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { Select } from 'primeng/select';
import { Storyboard, storyboardNodes, ThePrecursorOfNewStoryboardNode } from '../../service/storyboard.service';
import { ApiService } from '../../../layout/service/api.service';

@Component({
    selector: 'app-edit-storyboard',
    standalone: true,
    imports: [
        TableModule,
        Button,
        IconField,
        InputIcon,
        InputText,
        Toolbar,
        Dialog,
        InputTextarea,
        ReactiveFormsModule,
        FormsModule,
        Toast,
        RouterLink,
        Select,
        NgIf
    ],
    template: `
        <p-toast />

        <p-dialog header="分镜表信息" [(visible)]="showStoryboardWindow" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '50%'}">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>分镜表名称（必填）</span>
                    <input pInputText type="text" [(ngModel)]="storyboard.StoryboardName" placeholder="分镜表名称"
                           style="width: 32rem;">
                    <span>分镜表描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="storyboard.StoryboardDescription" placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>封面图片url</span>
                    <input pInputText type="text" [(ngModel)]="storyboard.coverUrl" placeholder="封面图片url"
                           style="width: 32rem;">
                    <span>是否完成</span>
                    <p-select [(ngModel)]="storyboard.isFinished" [options]="finishedOptions"
                              optionLabel="isStoryboardFinished" placeholder="{{ storyboard.isFinished? '是': '否' }}"
                              [style]="{width: '32rem'}" />
                    <span>是否公开</span>
                    <p-select [(ngModel)]="storyboard.isPublic" [options]="publicOptions"
                              optionLabel="isStoryboardPublic"
                              placeholder="{{ storyboard.isPublic? '是': '否' }}" [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="saveStoryboardInfo()"></p-button>
                    </div>
                </div>
            </div>
        </p-dialog>


        <p-dialog header="确认" [(visible)]="displayRemoveStoryboardConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除分镜表？</span>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times" (click)="displayRemoveStoryboardConfirmationWindow = false"
                          text
                          severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="deleteTheStoryboard()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>


        <div class="card flex flex-col gap-4">
            <p-toolbar>
                <ng-template #start>
                    <p-button icon="pi pi-fw pi-list" class="mr-2" severity="secondary" text
                              (click)="goBack()"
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
                        <input pInputText placeholder="搜索镜号或分镜描述" (input)="filterStoryboards($event)"
                               style="width: 14rem">
                    </p-iconfield>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="showStoryboardWindow = true; initEditStoryboardInfoWindow();"
                              title="分镜表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveStoryboardConfirmationWindow = true"
                              *ngIf="!storyboard.isInTrashBin" />
                    <p-button icon="pi pi-fw pi-pencil" class="mr-2" severity="secondary" text title="编辑"
                              (click)="editStoryboard2()"
                              *ngIf="!storyboard.isInTrashBin" />
                </ng-template>
            </p-toolbar>

            <p-table [value]="storyboardNodes" [scrollable]="true" styleClass="mt-4"
                     [class]="['h-full']" [paginator]="true" [rows]="50" [rowsPerPageOptions]="[50, 100, 150]"
                     [responsive]="true">
                <ng-template #header>
                    <tr>
                        <!--                        <th style="min-width:16rem" pFrozenColumn class="font-bold">分镜结点自身的id</th>-->
                        <th style="min-width:16rem">视频</th>
                        <th style="min-width:8rem">镜号</th>
                        <th style="min-width:10rem">镜头移动</th>
                        <th style="min-width:10rem">镜头景别</th>
                        <th style="min-width:10rem">画面内容描述</th>
                        <th style="min-width:8rem">时长</th>
                        <th style="min-width:10rem">音乐音响</th>
                        <th style="min-width:10rem">人声</th>
                    </tr>
                </ng-template>
                <ng-template #body let-storyboardNode>
                    <tr>
                        <!--                        <td pFrozenColumn class="font-bold">{{ storyboardNode.StoryboardNodeId }}</td>-->
                        <td style="min-width:100px">
                            <video controls style="height: 10rem !important; width: 20rem !important;"
                                   *ngIf="storyboardNode.VideoUrl !== '' && storyboardNode.VideoUrl !== null">
                                <source src="{{ storyboardNode.VideoUrl }}" type="video/mp4">
                            </video>
                        </td>
                        <td>{{ storyboardNode.ShotNumber }}</td>
                        <td>{{ storyboardNode.CameraMotion }}</td>
                        <td>{{ storyboardNode.Shots }}</td>
                        <td>{{ storyboardNode.DescriptionOfTheShots }}</td>
                        <td>{{ storyboardNode.LengthOfTime }}</td>
                        <td>
                            <span class="text-base"
                                  *ngIf="storyboardNode.Music !== '' && storyboardNode.Music !== null">{{ storyboardNode.Music }}</span>
                        </td>
                        <td>
                            <span class="text-base"
                                  *ngIf="storyboardNode.HumanAudio !== '' && storyboardNode.HumanAudio !== null">{{ storyboardNode.HumanAudio }}</span>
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
    storyboardId: bigint = BigInt(-1);
    storyboardNodeList: ThePrecursorOfNewStoryboardNode[] = [];
    DescriptionOfTheShots: string = '';
    storyboard: Storyboard = {
        StoryboardId: BigInt(-1),
        StoryboardName: '',
        StoryboardDescription: '',
        coverUrl: '',
        isInTrashBin: false,
        isFinished: false,
        isPublic: false
    };
    mpStoryboardNode: Map<string, storyboardNodes> = new Map();
    finishedOptions: any[] = [
        { isStoryboardFinished: '是', value: true },
        { isStoryboardFinished: '否', value: false }
    ];
    publicOptions: any[] = [
        { isStoryboardPublic: '是', value: true },
        { isStoryboardPublic: '否', value: false }
    ];
    storyboardNodes: storyboardNodes[] = [];
    originalStoryboardNodes: storyboardNodes[] = [];
    NewStoryboardNode: storyboardNodes = {
        StoryboardId: BigInt(-1),
        StoryboardNodeId: '',
        ShotNumber: '0',
        CameraMotion: '',
        Shots: '',
        LengthOfTime: '',
        Music: '',
        DescriptionOfTheShots: '',
        HumanAudio: '',
        VideoUrl: '',
        precursor: '',
        successor: ''
    };
    displayRemoveStoryboardConfirmationWindow = false;
    type: any;
    reference: any;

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
        this.storyboardId = BigInt(this.route.snapshot.queryParams['id']);
        this.type = this.route.snapshot.queryParams['type'];
        this.reference = this.route.snapshot.queryParams['reference'];
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/storyboardInfo?storyboardId=' + this.storyboardId, {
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
                    this.storyboard = data.data;
                    this.titleService.setTitle('正在预览分镜表：' + data.data.StoryboardName + ' - Storyline');
                } else {
                    this.titleService.setTitle('好像出了点问题 - Storyline');
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
            this.loadStoryboardNodes();
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/storyboardInfo?storyboardId=' + this.storyboardId, {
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
                    this.storyboard = data.data;
                    this.titleService.setTitle('正在预览分镜表：' + data.data.StoryboardName + ' - Storyline');
                } else {
                    this.titleService.setTitle('好像出了点问题 - Storyline');
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
            this.loadStoryboardNodes();
        }
    }

    loadStoryboardNodes() {
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/getStoryboardNodes?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    if (data.data.length !== 0) {
                        let tmp = data.data;
                        this.storyboardNodes = [];
                        let theBeginStoryboardNode = tmp[0];
                        for (let i = 0; i < tmp.length; i++) {
                            if (tmp[i].precursor == -1) {
                                theBeginStoryboardNode = tmp[i];
                                break;
                            }
                        }
                        this.mpStoryboardNode = new Map();
                        for (let i = 0; i < tmp.length; i++) {
                            this.mpStoryboardNode.set(tmp[i].StoryboardNodeId, tmp[i]);
                        }
                        let tmpStoryboardNode = theBeginStoryboardNode;
                        for (; tmpStoryboardNode.successor !== '-1'; tmpStoryboardNode = this.mpStoryboardNode.get(tmpStoryboardNode.successor)) {
                            this.storyboardNodes.push(tmpStoryboardNode);
                        }
                        this.storyboardNodes.push(tmpStoryboardNode);
                        this.originalStoryboardNodes = this.storyboardNodes;
                    }
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/getStoryboardNodes?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    if (data.data.length !== 0) {
                        let tmp = data.data;
                        this.storyboardNodes = [];
                        let theBeginStoryboardNode = tmp[0];
                        for (let i = 0; i < tmp.length; i++) {
                            if (tmp[i].precursor == -1) {
                                theBeginStoryboardNode = tmp[i];
                                break;
                            }
                        }
                        this.mpStoryboardNode = new Map();
                        for (let i = 0; i < tmp.length; i++) {
                            this.mpStoryboardNode.set(tmp[i].StoryboardNodeId, tmp[i]);
                        }
                        let tmpStoryboardNode = theBeginStoryboardNode;
                        for (; tmpStoryboardNode.successor !== '-1'; tmpStoryboardNode = this.mpStoryboardNode.get(tmpStoryboardNode.successor)) {
                            this.storyboardNodes.push(tmpStoryboardNode);
                        }
                        this.storyboardNodes.push(tmpStoryboardNode);
                        this.originalStoryboardNodes = this.storyboardNodes;
                    }
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    saveStoryboardInfo() {

        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/updateStoryboardInfo?storyboardId=' + this.storyboardId, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify(this.storyboard)
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showStoryboardWindow = false;
                    this.showSuccessViaToast('保存成功', '已成功保存分镜表信息');
                } else {
                    this.showWarnViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/updateStoryboardInfo?storyboardId=' + this.storyboardId, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify(this.storyboard)
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showStoryboardWindow = false;
                    this.showSuccessViaToast('保存成功', '已成功保存分镜表信息');
                } else {
                    this.showWarnViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showStoryboardWindow = true;
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    goBack() {
        window.location.href = this.reference;
    }

    protected initEditStoryboardInfoWindow() {
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/storyboardInfo?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.storyboard = data.data;
                } else {
                    this.showErrorViaToast('好像出了点问题', '请稍后再试');
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/storyboardInfo?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.storyboard = data.data;
                } else {
                    this.showErrorViaToast('好像出了点问题', '请稍后再试');
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    protected initAddStoryboardNodeWindow() {
        this.NewStoryboardNode = {
            StoryboardId: this.storyboardId,
            StoryboardNodeId: '',
            ShotNumber: '0',
            CameraMotion: '',
            Shots: '',
            LengthOfTime: '',
            Music: '',
            DescriptionOfTheShots: '',
            HumanAudio: '',
            VideoUrl: '',
            precursor: ''
        };
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/getStoryboardNodes?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                let tmp = data.data;
                this.storyboardNodeList = [];
                if (tmp.length == 0) {
                    this.storyboardNodeList.push({ precursor: '-1', ShotNumber: '-1' });
                    this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
                } else {
                    this.storyboardNodeList.push({ precursor: '-1', ShotNumber: '-1' });
                    this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
                    let theBeginStoryboardNode = tmp[0];
                    for (let i = 0; i < tmp.length; i++) {
                        if (tmp[i].precursor == '-1') {
                            theBeginStoryboardNode = tmp[i];
                            break;
                        }
                    }
                    this.mpStoryboardNode = new Map();
                    for (let i = 0; i < tmp.length; i++) {
                        this.mpStoryboardNode.set(tmp[i].StoryboardNodeId, tmp[i]);
                    }
                    let tmpStoryboardNode = theBeginStoryboardNode;
                    for (; tmpStoryboardNode.successor !== '-1'; tmpStoryboardNode = this.mpStoryboardNode.get(tmpStoryboardNode.successor)) {
                        this.storyboardNodeList.push({
                            precursor: tmpStoryboardNode.StoryboardNodeId,
                            ShotNumber: tmpStoryboardNode.ShotNumber.toString(),
                            DescriptionOfTheShots: tmpStoryboardNode.DescriptionOfTheShots
                        });
                    }
                    this.storyboardNodeList.push({
                        precursor: tmpStoryboardNode.StoryboardNodeId,
                        ShotNumber: tmpStoryboardNode.ShotNumber.toString(),
                        DescriptionOfTheShots: tmpStoryboardNode.DescriptionOfTheShots
                    });
                }
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/getStoryboardNodes?storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    if (data.data.length !== 0) {
                        let tmp = data.data;
                        this.storyboardNodes = [];
                        let theBeginStoryboardNode = tmp[0];
                        for (let i = 0; i < tmp.length; i++) {
                            if (tmp[i].precursor == -1) {
                                theBeginStoryboardNode = tmp[i];
                                break;
                            }
                        }
                        this.mpStoryboardNode = new Map();
                        for (let i = 0; i < tmp.length; i++) {
                            this.mpStoryboardNode.set(tmp[i].StoryboardNodeId, tmp[i]);
                        }
                        let tmpStoryboardNode = theBeginStoryboardNode;
                        for (; tmpStoryboardNode.successor !== '-1'; tmpStoryboardNode = this.mpStoryboardNode.get(tmpStoryboardNode.successor)) {
                            this.storyboardNodes.push(tmpStoryboardNode);
                        }
                        this.storyboardNodes.push(tmpStoryboardNode);
                        this.originalStoryboardNodes = this.storyboardNodes;
                    }
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    filterStoryboards(event: any) {
        this.storyboardNodes = this.originalStoryboardNodes.filter((val) => val.DescriptionOfTheShots?.includes(event.target.value) || val.ShotNumber?.toString()?.includes(event.target.value));
    }

    deleteTheStoryboard() {
        this.displayRemoveStoryboardConfirmationWindow = false;
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StoryboardId: this.storyboardId.toString() })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('删除成功', '已成功删除分镜表');
                    window.location.href = this.reference;
                } else {
                    this.displayRemoveStoryboardConfirmationWindow = true;
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.displayRemoveStoryboardConfirmationWindow = true;
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({ StoryboardId: this.storyboardId.toString() })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('删除成功', '已成功删除分镜表');
                    window.location.href = this.reference;
                } else {
                    this.displayRemoveStoryboardConfirmationWindow = true;
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.displayRemoveStoryboardConfirmationWindow = true;
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    editStoryboard2() {
        /**
         * [routerLink]="['/functions/editStoryboard']"
         * [queryParams]="{ id: storyboardId, type: type, reference: reference }"
         */
        window.location.replace('/functions/editStoryboard?id=' + this.storyboardId + '&type=' + this.type + '&reference=' + this.reference);
    }
}
