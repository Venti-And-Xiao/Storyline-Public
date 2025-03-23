declare var MuiPlayer: any;

import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { Button, ButtonDirective } from 'primeng/button';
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
import { Menu } from 'primeng/menu';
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
        NgIf,
        ButtonDirective,
        Menu
    ],
    template: `
        <p-toast />

        <p-menu #menu [popup]="true" [model]="overlayMenuItems"></p-menu>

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

        <p-dialog header="添加分镜" [(visible)]="addStoryboardNodeWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span>镜号（必填）</span>
                <input pInputText type="text" placeholder="请输入镜号" [(ngModel)]="NewStoryboardNode.ShotNumber" />
                <span>镜头运动（必填）</span>
                <input pInputText type="text" placeholder="请输入镜头运动"
                       [(ngModel)]="NewStoryboardNode.CameraMotion" />
                <span>镜头景别（必填）</span>
                <input pInputText type="text" placeholder="请输入镜头景别" [(ngModel)]="NewStoryboardNode.Shots" />
                <span>时长（hh:mm:ss）（必填）</span>
                <input pInputText type="text" placeholder="请输入时长" [(ngModel)]="NewStoryboardNode.LengthOfTime" />
                <span>音乐音响</span>
                <input pInputText type="text" placeholder="请输入音乐音响" [(ngModel)]="NewStoryboardNode.Music" />
                <span>画面内容描述</span>
                <input pInputText type="text" placeholder="请输入画面内容描述"
                       [(ngModel)]="NewStoryboardNode.DescriptionOfTheShots" />
                <span>人声</span>
                <input pInputText type="text" placeholder="请输入人声内容" [(ngModel)]="NewStoryboardNode.HumanAudio" />
                <span>视频或图片的url</span>
                <input pInputText type="text" placeholder="请输入视频或图片的url"
                       [(ngModel)]="NewStoryboardNode.VideoUrl" />
                <span>它的前一个镜头（必填）</span>
                <!--                <select pInputText type="text" placeholder="请输入它的前一个镜头"-->
                <!--                        [(ngModel)]="ThePrecursorOfNewStoryboardNode" (click)="showStoryboardNodeDescription($event)">-->
                <!--                    <option *ngFor="let item of storyboardNodeList"-->
                <!--                            [value]="item.precursor">{{ item.ShotNumber }}-->
                <!--                    </option>-->
                <!--                </select>-->
                <p-select [(ngModel)]="ThePrecursorOfNewStoryboardNode" [options]="storyboardNodeList"
                          optionLabel="ShotNumber" placeholder="请选择前一个镜头"
                          (click)="showStoryboardNodeDescription()"></p-select>
                <span>前一个镜头相关的描述</span>
                <textarea pInputTextarea type="text" placeholder="请输入前一个镜头相关的描述"
                          style="height: 10rem;" [(ngModel)]="DescriptionOfTheShots" disabled></textarea>
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              (click)="addStoryboardNode()"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="addStoryboardNodeWindowDisplay = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改分镜" [(visible)]="EditStoryboardNodeWindowDisplay" modal="modal" [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span>镜号（必填）</span>
                <input pInputText type="text" placeholder="请输入镜号" [(ngModel)]="NewStoryboardNode.ShotNumber" />
                <span>镜头运动（必填）</span>
                <input pInputText type="text" placeholder="请输入镜头运动"
                       [(ngModel)]="NewStoryboardNode.CameraMotion" />
                <span>镜头景别（必填）</span>
                <input pInputText type="text" placeholder="请输入镜头景别" [(ngModel)]="NewStoryboardNode.Shots" />
                <span>时长（hh:mm:ss）（必填）</span>
                <input pInputText type="text" placeholder="请输入时长" [(ngModel)]="NewStoryboardNode.LengthOfTime" />
                <span>音乐音响</span>
                <input pInputText type="text" placeholder="请输入音乐音响" [(ngModel)]="NewStoryboardNode.Music" />
                <span>画面内容描述</span>
                <input pInputText type="text" placeholder="请输入画面内容描述"
                       [(ngModel)]="NewStoryboardNode.DescriptionOfTheShots" />
                <span>人声</span>
                <input pInputText type="text" placeholder="请输入人声内容" [(ngModel)]="NewStoryboardNode.HumanAudio" />
                <span>视频或图片的url</span>
                <input pInputText type="text" placeholder="请输入视频或图片的url"
                       [(ngModel)]="NewStoryboardNode.VideoUrl" />
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              (click)="updateStoryboardNodeContent()"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="EditStoryboardNodeWindowDisplay = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="移动当前分镜位置" [(visible)]="moveStoryboardNodeWindowDisplay" modal="modal"
                  [responsive]="true"
                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span>它的前一个镜头</span>
                <p-select [(ngModel)]="ThePrecursorOfNewStoryboardNode1" [options]="storyboardNodeList1"
                          optionLabel="ShotNumber" placeholder="请选择前一个镜头"
                          (click)="showStoryboardNodeDescription()"></p-select>
                <!--                <span>前一个镜头相关的描述</span>-->
                <!--                <textarea pInputTextarea type="text" placeholder="请输入前一个镜头相关的描述"-->
                <!--                          style="height: 10rem;" [(ngModel)]="DescriptionOfTheShots" disabled></textarea>-->
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              (click)="moveTheStoryboardNode()"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="moveStoryboardNodeWindowDisplay = false"></p-button>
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

        <p-dialog #previewDialog header="预览" [(visible)]="displayImageViewer" [modal]="true" [style]="{width: '70%'}"
                  (onHide)="processHidePreviewVideo()" (onShow)="processShowPreviewVideo()">
            <img src="{{ imageUrl }}" alt="Image" style="width: 100%;" *ngIf="isVideoOrImageFile(imageUrl) === 0" />
            <div #muiPlayerContainer id="mui-player" style="width: 100%;"
                 *ngIf="isVideoOrImageFile(imageUrl) == 1"></div>
            <div class="flex gap-4 items-center justify-center" *ngIf="isVideoOrImageFile(imageUrl) == -1">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>无法预览此文件</span>
            </div>
        </p-dialog>

        <p-dialog header="确认" [(visible)]="displayRemoveStoryboardNodeConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除分镜结点？</span>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times"
                          (click)="displayRemoveStoryboardNodeConfirmationWindow = false"
                          text severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="deleteTheStoryboardNode()" severity="danger" outlined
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
                    <p-button icon="pi pi-plus" class="mr-2" severity="secondary" text
                              (click)="addStoryboardNodeWindowDisplay = true; initAddStoryboardNodeWindow()"
                              title="添加分镜结点" *ngIf="!storyboard.isInTrashBin" />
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
                    <p-button icon="pi pi-fw pi-eye" class="mr-2" severity="secondary" text title="预览"
                              (click)="previewStoryboard()" />
                    <p-button icon="pi pi-check" class="mr-2" severity="secondary" text title="保存"
                              (click)="showInfoViaToast('小提示', '从你插入分镜的那一刻起，系统已经自动保存了你的分镜表')" />
                </ng-template>
            </p-toolbar>

            <p-table [value]="storyboardNodes" [scrollable]="true" styleClass="mt-4"
                     [class]="['h-full']" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[10, 20, 30]"
                     [responsive]="true">
                <ng-template #header>
                    <tr>
                        <!--                        <th style="min-width:16rem" pFrozenColumn class="font-bold">分镜结点自身的id</th>-->
                        <th style="min-width:16rem">视频或图片</th>
                        <th style="min-width:8rem">镜号</th>
                        <th style="min-width:10rem">镜头移动</th>
                        <th style="min-width:10rem">镜头景别</th>
                        <th style="min-width:10rem">画面内容描述</th>
                        <th style="min-width:8rem">时长</th>
                        <th style="min-width:10rem">音乐音响</th>
                        <th style="min-width:10rem">人声内容</th>
                        <th style="min-width:10rem">操作</th>
                    </tr>
                </ng-template>
                <ng-template #body let-storyboardNode>
                    <tr>
                        <!--                        <td class="font-bold">{{ storyboardNode.StoryboardNodeId }}-->
                        <!--                        </td>-->
                        <td style="min-width:100px">
                            <video style="height: 10rem !important; width: 20rem !important;"
                                   class="custom-video-player"
                                   *ngIf="storyboardNode.VideoUrl !== '' && storyboardNode.VideoUrl !== null && isVideoOrImageFile(storyboardNode.VideoUrl) === 1"
                                   (click)="showImageViewer(storyboardNode.VideoUrl)">
                                <source src="{{ storyboardNode.VideoUrl }}" type="video/mp4" disabled>
                            </video>
                            <img
                                *ngIf="storyboardNode.VideoUrl !== '' && storyboardNode.VideoUrl !== null && isVideoOrImageFile(storyboardNode.VideoUrl) === 0"
                                src="{{ storyboardNode.VideoUrl }}" alt="Image"
                                style="height: 10rem !important; width: 20rem !important;"
                                (click)="showImageViewer(storyboardNode.VideoUrl)" />
                            <span class="text-base"
                                  *ngIf="storyboardNode.VideoUrl !== '' && storyboardNode.VideoUrl !== null && isVideoOrImageFile(storyboardNode.VideoUrl) === -1">当前视频格式不支持预览</span>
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
                        <td>
                            <p-button icon="pi pi-pencil" class="mr-2" severity="info" text
                                      (click)="initEditStoryboardNodeWindow(storyboardNode)" />
                            <button type="button" pButton icon="pi pi-chevron-down" text
                                    (click)="menu.toggle($event); selectedStoryboardNodeId = storyboardNode.StoryboardNodeId"></button>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `,
    providers: [MessageService]
})
export class EditStoryboard implements OnInit, AfterViewInit {

    @ViewChild('videoPlayer') videoPlayer: ElementRef<HTMLVideoElement>;
    @ViewChild('muiPlayerContainer') muiPlayerContainer: ElementRef;
    @ViewChild('previewDialog') previewDialog: Dialog;

    showStoryboardWindow: boolean = false;
    storyboardId: bigint = BigInt(-1);
    addStoryboardNodeWindowDisplay: boolean = false;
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

    overlayMenuItems = [
        {
            label: '移动',
            icon: 'pi pi-arrow-right',
            command: () => {
                this.initMoveStoryboardNodeWindow();
            }
        },
        {
            label: '在此之前插入',
            icon: 'pi pi-arrow-up-left',
            command: () => {
                this.addStoryboardNodeWindowDisplay = true;
                this.initInsertStoryboardNodeFront();
            }
        },
        {
            label: '在此之后插入',
            icon: 'pi pi-arrow-down-left',
            command: () => {
                this.addStoryboardNodeWindowDisplay = true;
                this.initInsertStoryboardNodeBack();
            }
        },
        {
            label: '删除',
            icon: 'pi pi-trash',
            command: () => {
                this.displayRemoveStoryboardNodeConfirmationWindow = true;
            }
        },
        {
            separator: true
        }
    ];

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
    ThePrecursorOfNewStoryboardNode: ThePrecursorOfNewStoryboardNode = {
        precursor: '',
        ShotNumber: '-1',
        DescriptionOfTheShots: ''
    };
    displayRemoveStoryboardConfirmationWindow = false;
    displayRemoveStoryboardNodeConfirmationWindow = false;
    selectedStoryboardNodeId: any;
    moveStoryboardNodeWindowDisplay = false;
    ThePrecursorOfNewStoryboardNode1: ThePrecursorOfNewStoryboardNode = {
        precursor: '',
        ShotNumber: '-1',
        DescriptionOfTheShots: ''
    };
    storyboardNodeList1: any[] = [];
    downStoryboardNodeWindowDisplay: boolean = false;
    type: any;
    EditStoryboardNodeWindowDisplay: boolean = false;
    reference: any;
    displayImageViewer: boolean = false;
    imageUrl: any;
    player: any;

    formatCurrency(value: number) {
        return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    }

    constructor(private titleService: Title, private cdr: ChangeDetectorRef, private route: ActivatedRoute, private service: MessageService) {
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

    /**
     * 判断是否是视频文件
     * @param url
     * @returns {number} 1: 是视频文件 0: 是图片文件 -1: 不是视频或图片文件
     */
    isVideoOrImageFile(url: string): number {
        const videoExtensions = /\.(mp4|webm|ogg)$/i;
        const imageExtensions = /\.(jpe?g|png|gif|bmp|webp|svg)$/i;
        if (videoExtensions.test(url))
            return 1;
        else if (imageExtensions.test(url))
            return 0;
        else
            return -1;
    }

    processHidePreviewVideo() {
        if (this.videoPlayer && this.videoPlayer.nativeElement) {
            this.videoPlayer.nativeElement.pause();
        }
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
                    this.titleService.setTitle('正在编辑分镜表：' + data.data.StoryboardName + ' - Storyline');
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
                    this.titleService.setTitle('正在编辑分镜表：' + data.data.StoryboardName + ' - Storyline');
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

    initInsertStoryboardNodeFront() {
        this.ThePrecursorOfNewStoryboardNode = {
            precursor: '',
            ShotNumber: '-1',
            DescriptionOfTheShots: ''
        };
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
                if (data.status == 'success') {
                    let tmp = data.data;
                    console.log(tmp);
                    this.storyboardNodeList = [];
                    if (tmp.length == 0) {
                        this.storyboardNodeList.push({
                            precursor: '-1',
                            ShotNumber: '-1',
                            DescriptionOfTheShots: '前面没有镜头，目前添加的是第一个镜头'
                        });
                        this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
                    } else {
                        this.storyboardNodeList.push({
                            precursor: '-1',
                            ShotNumber: '-1',
                            DescriptionOfTheShots: '前面没有镜头，目前添加的是第一个镜头'
                        });
                        this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
                        let theBeginStoryboardNode = tmp[0];
                        for (let i = 0; i < tmp.length; i++) {
                            if (tmp[i].precursor == '-1') {
                                theBeginStoryboardNode = tmp[i];
                                break;
                            }
                        }
                        console.log(theBeginStoryboardNode);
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
                    if (this.mpStoryboardNode.get(this.selectedStoryboardNodeId).precursor === '-1') {
                        this.ThePrecursorOfNewStoryboardNode = {
                            precursor: '-1',
                            ShotNumber: '-1',
                            DescriptionOfTheShots: '前面没有镜头，目前添加的是第一个镜头'
                        };
                    } else {
                        let precursorStoryboardNodeId = this.mpStoryboardNode.get(this.selectedStoryboardNodeId).precursor;
                        this.ThePrecursorOfNewStoryboardNode = {
                            precursor: precursorStoryboardNodeId,
                            ShotNumber: this.mpStoryboardNode.get(precursorStoryboardNodeId).ShotNumber,
                            DescriptionOfTheShots: this.mpStoryboardNode.get(precursorStoryboardNodeId).DescriptionOfTheShots
                        };
                    }
                    this.showStoryboardNodeDescription();
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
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
                    if (this.mpStoryboardNode.get(this.selectedStoryboardNodeId).precursor === '-1') {
                        this.ThePrecursorOfNewStoryboardNode.precursor = '-1';
                        this.ThePrecursorOfNewStoryboardNode.ShotNumber = '-1';
                    } else {
                        let precursorStoryboardNodeId = this.mpStoryboardNode.get(this.selectedStoryboardNodeId).precursor;
                        this.ThePrecursorOfNewStoryboardNode = {
                            precursor: precursorStoryboardNodeId,
                            ShotNumber: this.mpStoryboardNode.get(precursorStoryboardNodeId).ShotNumber,
                            DescriptionOfTheShots: this.mpStoryboardNode.get(precursorStoryboardNodeId).DescriptionOfTheShots
                        };
                    }
                    this.showStoryboardNodeDescription();
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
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

    initInsertStoryboardNodeBack() {
        this.ThePrecursorOfNewStoryboardNode = {
            precursor: '',
            ShotNumber: '-1',
            DescriptionOfTheShots: ''
        };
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
                if (data.status == 'success') {
                    let tmp = data.data;
                    console.log(tmp);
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
                        console.log(theBeginStoryboardNode);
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
                        this.ThePrecursorOfNewStoryboardNode = {
                            precursor: this.selectedStoryboardNodeId,
                            ShotNumber: this.mpStoryboardNode.get(this.selectedStoryboardNodeId).ShotNumber,
                            DescriptionOfTheShots: this.mpStoryboardNode.get(this.selectedStoryboardNodeId).DescriptionOfTheShots
                        };
                        this.showStoryboardNodeDescription();
                    }
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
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
                    this.ThePrecursorOfNewStoryboardNode = {
                        precursor: this.selectedStoryboardNodeId,
                        ShotNumber: this.mpStoryboardNode.get(this.selectedStoryboardNodeId).ShotNumber,
                        DescriptionOfTheShots: this.mpStoryboardNode.get(this.selectedStoryboardNodeId).DescriptionOfTheShots
                    };
                    this.showStoryboardNodeDescription();
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    goBack() {
        window.location.href = this.reference;
    }

    addStoryboardNode() {
        this.addStoryboardNodeWindowDisplay = false;
        if (this.NewStoryboardNode.ShotNumber === '-1') {
            this.showWarnViaToast('警告', '请填写镜号');
            return;
        }
        if (this.NewStoryboardNode.CameraMotion == '') {
            this.showWarnViaToast('警告', '请填写镜头运动');
            return;
        }
        if (this.NewStoryboardNode.Shots == '') {
            this.showWarnViaToast('警告', '请填写镜头景别');
            return;
        }
        if (this.NewStoryboardNode.LengthOfTime == '') {
            this.showWarnViaToast('警告', '请填写时长');
            return;
        }
        if (this.ThePrecursorOfNewStoryboardNode.precursor === undefined || this.ThePrecursorOfNewStoryboardNode.precursor === '') {
            this.showWarnViaToast('警告', '请填写前一个镜头');
            return;
        }
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/insertStoryboardNode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    ShotNumber: this.NewStoryboardNode.ShotNumber?.toString(),
                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                    Shots: this.NewStoryboardNode.Shots,
                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                    Music: this.NewStoryboardNode.Music,
                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                    precursor: this.ThePrecursorOfNewStoryboardNode.precursor.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('添加成功', '已成功添加分镜结点');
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
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                    this.addStoryboardNodeWindowDisplay = true;
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                this.addStoryboardNodeWindowDisplay = true;
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/insertStoryboardNode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    ShotNumber: this.NewStoryboardNode.ShotNumber?.toString(),
                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                    Shots: this.NewStoryboardNode.Shots,
                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                    Music: this.NewStoryboardNode.Music,
                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                    precursor: this.ThePrecursorOfNewStoryboardNode.precursor.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('添加成功', '已成功添加分镜结点');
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
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                    this.addStoryboardNodeWindowDisplay = true;
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                this.addStoryboardNodeWindowDisplay = true;
            });
        }
    }

    saveStoryboardInfo() {
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/updateStoryboardInfo?storyboardId' + this.storyboardId, {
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
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    showStoryboardNodeDescription() {
        let tmp = this.ThePrecursorOfNewStoryboardNode;
        console.log(tmp);
        if (tmp.ShotNumber === undefined || tmp.ShotNumber === '-1') {
            this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
        } else if (tmp.DescriptionOfTheShots !== '') {
            this.DescriptionOfTheShots = tmp.DescriptionOfTheShots;
        } else {
            this.DescriptionOfTheShots = '这个镜头没有描述';
        }
    }

    filterStoryboards(event: any) {
        this.storyboardNodes = this.originalStoryboardNodes.filter((val) => val.DescriptionOfTheShots?.includes(event.target.value) || val.ShotNumber?.toString()?.includes(event.target.value));
    }

    moveTheStoryboardNode() {
        if (this.type === 'personal') {
            // 获得selectedStoryboardNodeId的信息
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/getStoryboardNodeInfo?storyboardNodeId=' + this.selectedStoryboardNodeId + '&storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.NewStoryboardNode = data.data;
                    console.log(this.NewStoryboardNode);
                    // 删除selectedStoryboardNodeId
                    fetch(ApiService.getApiUrl() + '/api/storyboard/user/deleteStoryboardNode', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Cookies': document.cookie
                        },
                        body: JSON.stringify({
                            StoryboardId: this.storyboardId.toString(),
                            StoryboardNodeId: this.selectedStoryboardNodeId
                        })
                    }).then(response => response.json()).then(data => {
                        if (data.status !== 'success') {
                            this.showErrorViaToast('好像出了点问题', data.message);
                        } else {
                            // 插入selectedStoryboardNodeId
                            fetch(ApiService.getApiUrl() + '/api/storyboard/user/insertStoryboardNode', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Cookies': document.cookie
                                },
                                body: JSON.stringify({
                                    StoryboardId: this.storyboardId.toString(),
                                    ShotNumber: this.NewStoryboardNode.ShotNumber?.toString(),
                                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                                    Shots: this.NewStoryboardNode.Shots,
                                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                                    Music: this.NewStoryboardNode.Music,
                                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                                    precursor: this.ThePrecursorOfNewStoryboardNode1.precursor
                                })
                            }).then(response => response.json()).then(data => {
                                if (data.status !== 'success') {
                                    this.showErrorViaToast('好像出了点问题', data.message);
                                } else {
                                    this.showSuccessViaToast('成功', '已成功移动镜头');
                                    this.loadStoryboardNodes();
                                    this.moveStoryboardNodeWindowDisplay = false;
                                    this.downStoryboardNodeWindowDisplay = false;
                                }
                            }).catch(error => {
                                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                            });
                        }
                    }).catch(error => {
                        this.showErrorViaToast('好像出了点问题', '请稍后再试');
                    });
                } else {
                    this.showWarnViaToast('好像出了点问题', data.message);
                    return;
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                return;
            });
        } else if (this.type === 'team') {
            // 获得selectedStoryboardNodeId的信息
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/getStoryboardNodeInfo?storyboardNodeId=' + this.selectedStoryboardNodeId + '&storyboardId=' + this.storyboardId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.NewStoryboardNode = data.data;
                    console.log(this.NewStoryboardNode);
                    // 删除selectedStoryboardNodeId
                    fetch(ApiService.getApiUrl() + '/api/storyboard/team/deleteStoryboardNode', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Cookies': document.cookie
                        },
                        body: JSON.stringify({
                            StoryboardId: this.storyboardId.toString(),
                            StoryboardNodeId: this.selectedStoryboardNodeId
                        })
                    }).then(response => response.json()).then(data => {
                        if (data.status !== 'success') {
                            this.showErrorViaToast('好像出了点问题', data.message);
                        } else {
                            // 插入selectedStoryboardNodeId
                            fetch(ApiService.getApiUrl() + '/api/storyboard/team/insertStoryboardNode', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Cookies': document.cookie
                                },
                                body: JSON.stringify({
                                    StoryboardId: this.storyboardId.toString(),
                                    ShotNumber: this.NewStoryboardNode.ShotNumber?.toString(),
                                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                                    Shots: this.NewStoryboardNode.Shots,
                                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                                    Music: this.NewStoryboardNode.Music,
                                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                                    precursor: this.ThePrecursorOfNewStoryboardNode1.precursor
                                })
                            }).then(response => response.json()).then(data => {
                                if (data.status !== 'success') {
                                    this.showErrorViaToast('好像出了点问题', data.message);
                                } else {
                                    this.showSuccessViaToast('成功', '已成功上移镜头');
                                    this.loadStoryboardNodes();
                                    this.moveStoryboardNodeWindowDisplay = false;
                                    this.downStoryboardNodeWindowDisplay = false;
                                }
                            }).catch(error => {
                                this.showErrorViaToast('好像出了点问题', '请稍后再试');
                            });
                        }
                    }).catch(error => {
                        this.showErrorViaToast('好像出了点问题', '请稍后再试');
                    });
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    closeConfirmation() {
        this.displayRemoveStoryboardNodeConfirmationWindow = false;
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

    deleteTheStoryboardNode() {
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/deleteStoryboardNode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    StoryboardNodeId: this.selectedStoryboardNodeId
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('删除成功', '已成功删除分镜结点');
                    this.displayRemoveStoryboardNodeConfirmationWindow = false;
                    this.loadStoryboardNodes();
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/deleteStoryboardNode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    StoryboardNodeId: this.selectedStoryboardNodeId
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('删除成功', '已成功删除分镜结点');
                    this.displayRemoveStoryboardNodeConfirmationWindow = false;
                    this.loadStoryboardNodes();
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    protected initAddStoryboardNodeWindow() {
        this.ThePrecursorOfNewStoryboardNode = {
            precursor: '',
            ShotNumber: '-1',
            DescriptionOfTheShots: ''
        };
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
                if (data.status == 'success') {
                    let tmp = data.data;
                    console.log(tmp);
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
                        console.log(theBeginStoryboardNode);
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
                            console.log(tmpStoryboardNode);
                            console.log(this.storyboardNodeList);
                        }
                        this.storyboardNodeList.push({
                            precursor: tmpStoryboardNode.StoryboardNodeId,
                            ShotNumber: tmpStoryboardNode.ShotNumber.toString(),
                            DescriptionOfTheShots: tmpStoryboardNode.DescriptionOfTheShots
                        });
                        console.log(this.storyboardNodeList);
                    }
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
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
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    initMoveStoryboardNodeWindow() {
        this.moveStoryboardNodeWindowDisplay = true;
        this.storyboardNodeList1 = [];
        this.storyboardNodeList1.push({ precursor: '-1', ShotNumber: '-1' });
        let tempList = this.originalStoryboardNodes.filter((val) => val.StoryboardNodeId !== this.selectedStoryboardNodeId);
        for (let i = 0; i < tempList.length; i++) {
            this.storyboardNodeList1.push({
                precursor: tempList[i].StoryboardNodeId,
                ShotNumber: tempList[i].ShotNumber.toString(),
                DescriptionOfTheShots: tempList[i].DescriptionOfTheShots
            });
        }
        this.ThePrecursorOfNewStoryboardNode1 = {
            precursor: '',
            ShotNumber: '-1',
            DescriptionOfTheShots: ''
        };
    }

    initEditStoryboardNodeWindow(storyboardNode: any) {
        this.EditStoryboardNodeWindowDisplay = true;
        this.NewStoryboardNode = storyboardNode;
    }

    updateStoryboardNodeContent() {
        if (this.type === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/storyboard/user/updateStoryboardNodeContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    StoryboardNodeId: this.NewStoryboardNode.StoryboardNodeId,
                    ShotNumber: this.NewStoryboardNode.ShotNumber,
                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                    Shots: this.NewStoryboardNode.Shots,
                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                    Music: this.NewStoryboardNode.Music,
                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                    precursor: this.NewStoryboardNode.precursor
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('成功', '已成功更新镜头信息');
                    this.loadStoryboardNodes();
                    this.EditStoryboardNodeWindowDisplay = false;
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        } else if (this.type === 'team') {
            console.log(this.NewStoryboardNode);
            fetch(ApiService.getApiUrl() + '/api/storyboard/team/updateStoryboardNodeContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    StoryboardId: this.storyboardId.toString(),
                    StoryboardNodeId: this.NewStoryboardNode.StoryboardNodeId,
                    ShotNumber: this.NewStoryboardNode.ShotNumber,
                    CameraMotion: this.NewStoryboardNode.CameraMotion,
                    Shots: this.NewStoryboardNode.Shots,
                    LengthOfTime: this.NewStoryboardNode.LengthOfTime,
                    Music: this.NewStoryboardNode.Music,
                    DescriptionOfTheShots: this.NewStoryboardNode.DescriptionOfTheShots,
                    HumanAudio: this.NewStoryboardNode.HumanAudio,
                    VideoUrl: this.NewStoryboardNode.VideoUrl,
                    precursor: this.NewStoryboardNode.precursor
                })
            }).then(response => response.json()).then(data => {
                if (data.status == 'success') {
                    this.showSuccessViaToast('成功', '已成功更新镜头信息');
                    this.loadStoryboardNodes();
                    this.EditStoryboardNodeWindowDisplay = false;
                } else {
                    this.showErrorViaToast('好像出了点问题', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    previewStoryboard() {
        /**
         * [routerLink]="['/functions/ViewStoryboard']"
         * [queryParams]="{ id: storyboardId, type: type, reference: reference }"
         */
        window.location.replace('/functions/ViewStoryboard?id=' + this.storyboardId + '&type=' + this.type + '&reference=' + this.reference);
    }

    ngAfterViewInit() {
    }

    getVideoFileName(url: string): string {
        const parts = url.split('/');
        return parts[parts.length - 1];
    }

    showImageViewer(VideoUrl: any) {
        if (this.imageUrl !== VideoUrl) {
            this.imageUrl = VideoUrl;
            if (this.muiPlayerContainer && this.muiPlayerContainer.nativeElement) {
                this.player = new MuiPlayer({
                    autoplay: true,
                    pageHead: false,
                    container: this.muiPlayerContainer.nativeElement,
                    src: this.imageUrl
                });
            } else {
                this.displayImageViewer = true;
                setTimeout(() => {
                    this.player = new MuiPlayer({
                        autoplay: true,
                        pageHead: false,
                        container: this.muiPlayerContainer.nativeElement,
                        src: this.imageUrl
                    });
                }, 20);
            }
        }
        this.displayImageViewer = true;
    }

    processShowPreviewVideo() {
        if (this.videoPlayer && this.videoPlayer.nativeElement) {
            this.videoPlayer.nativeElement.play();
        }
    }
}
