declare var MuiPlayer: any;

import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDragPreview, CdkDropList } from '@angular/cdk/drag-drop';
import { moveAfter } from './shot-order';
import { anchorOptions, reconcileShot, shotText, visibleShots } from './shot-draft';
import { LiveUpdates } from '../live-updates';
import { returnUrl } from '../../auth/session';
import { TableModule } from 'primeng/table';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';
import { NgIf } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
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
        CdkDropList, CdkDrag, CdkDragHandle, CdkDragPreview,
        TableModule,
        Button,
        IconField,
        InputIcon,
        InputText,
        Toolbar,
        Dialog,
        Textarea,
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

        <p-dialog header="分镜表信息" [(visible)]="showStoryboardWindow" modal="modal"
                  [style]="{width: '38rem', height: '50%'}">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>分镜表名称（必填）</span>
                    <input pInputText type="text" [(ngModel)]="storyboard.StoryboardName" placeholder="分镜表名称"
                           style="width: 32rem;">
                    <span>分镜表描述（必填）</span>
                    <textarea pTextarea type="text" [(ngModel)]="storyboard.StoryboardDescription" placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>封面图片url</span>
                    <input pInputText type="text" [(ngModel)]="storyboard.coverUrl" placeholder="封面图片url"
                           style="width: 32rem;">
                    <span>是否完成</span>
                    <p-select [(ngModel)]="storyboard.isFinished" [options]="finishedOptions"
                              optionValue="value" optionLabel="isStoryboardFinished" placeholder="{{ storyboard.isFinished? '是': '否' }}"
                              [style]="{width: '32rem'}" />
                    <span>是否公开</span>
                    <p-select [(ngModel)]="storyboard.isPublic" [options]="publicOptions"
                              optionValue="value" optionLabel="isStoryboardPublic"
                              placeholder="{{ storyboard.isPublic? '是': '否' }}" [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" [disabled]="!canEdit" (click)="saveStoryboardInfo()"></p-button>
                    </div>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="添加分镜" [(visible)]="addStoryboardNodeWindowDisplay" modal="modal"
                  [focusOnShow]="false" (onShow)="focusShot(addedShot)"
                  [closable]="!savingNode" [closeOnEscape]="!savingNode"
                  [class]="['h-fit']" [style]="{width: 'min(40rem, 95vw)', maxHeight: '88dvh'}">
            <div class="flex flex-col gap-4" [attr.inert]="savingNode ? '' : null">
                <div *ngIf="!canEdit" role="alert" class="sync-notice">
                    当前无法编辑，可先复制未提交的内容。
                    <p-button label="复制草稿" text (click)="copyDraft()" />
                </div>
                <textarea *ngIf="manualCopy" pTextarea readonly [value]="manualCopy" #draft
                          aria-label="手动复制草稿" (focus)="draft.select()"></textarea>
                <span>镜号（必填）</span>
                <input #addedShot pInputText type="text" placeholder="请输入镜号" [(ngModel)]="NewStoryboardNode.ShotNumber" />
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
                <span role="alert" *ngIf="anchorMissing">原来的前一个镜头已被删除，请重新选择插入位置。</span>
                <p-select [(ngModel)]="ThePrecursorOfNewStoryboardNode" [options]="storyboardNodeList"
                          optionLabel="ShotNumber" placeholder="请选择前一个镜头"
                          (onChange)="showStoryboardNodeDescription()"></p-select>
                <span>前一个镜头相关的描述</span>
                <textarea pTextarea type="text" placeholder="请输入前一个镜头相关的描述"
                          style="height: 10rem;" [(ngModel)]="DescriptionOfTheShots" disabled></textarea>
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              [disabled]="!canEdit || savingNode || anchorMissing" (click)="addStoryboardNode()"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="addStoryboardNodeWindowDisplay = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改分镜" [(visible)]="EditStoryboardNodeWindowDisplay" modal="modal"
                  [focusOnShow]="false" (onShow)="focusShot(editedShot)"
                  (onHide)="clearEdit()" [closable]="!savingNode" [closeOnEscape]="!savingNode"
                  [class]="['h-fit']" [style]="{width: 'min(40rem, 95vw)', maxHeight: '88dvh'}">
            <div class="flex flex-col gap-4" [attr.inert]="savingNode ? '' : null">
                <div *ngIf="!canEdit" role="alert" class="sync-notice">
                    当前无法编辑，可先复制未提交的内容。
                    <p-button label="复制草稿" text (click)="copyDraft()" />
                </div>
                <textarea *ngIf="manualCopy" pTextarea readonly [value]="manualCopy" #draft
                          aria-label="手动复制草稿" (focus)="draft.select()"></textarea>
                @if (canEdit && editMissing) {
                    <div class="sync-notice" role="alert">
                        此镜头已被删除。你的输入仍在下方，可以复制或另存为新镜头。
                        <div class="flex flex-wrap gap-2">
                            <p-button label="复制草稿" text (click)="copyDraft()" />
                            <p-button label="作为新镜头添加" outlined (click)="restoreAsNew()" />
                        </div>
                    </div>
                } @else if (canEdit && editChanged) {
                    <div class="sync-notice" role="alert">
                        @if (conflicts.length) {
                            <p>以下字段存在冲突，请先核对最新内容，再选择保留哪些修改。</p>
                            @for (conflict of conflicts; track conflict.label) {
                                <p>{{ conflict.label }}（最新）：{{ conflict.remote || '空' }}</p>
                            }
                        } @else {
                            <p>其他人更新了这个镜头。保存时将自动合并不同字段的修改。</p>
                        }
                        <div class="flex flex-wrap gap-2">
                            <p-button label="复制草稿" text (click)="copyDraft()" />
                            <p-button label="载入最新内容" outlined (click)="resolveEdit(false)" />
                            <p-button label="保留我的修改" outlined (click)="resolveEdit(true)" />
                        </div>
                    </div>
                }
                <span>镜号（必填）</span>
                <input #editedShot pInputText type="text" placeholder="请输入镜号" [(ngModel)]="NewStoryboardNode.ShotNumber" />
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
                <small role="alert" *ngIf="editMissing || conflicts.length">请先查看上方的协作更新，当前草稿尚未保存。</small>
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              [disabled]="!canEdit || savingNode || editMissing || !!conflicts.length"
                              (click)="updateStoryboardNodeContent()"></p-button>
                    <p-button label="取消" icon="pi pi-times" class="p-button-text" text outlined
                              severity="warn" (click)="EditStoryboardNodeWindowDisplay = false"></p-button>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="移动当前分镜位置" [(visible)]="moveStoryboardNodeWindowDisplay" modal="modal"

                  [class]="['h-fit']" [style]="{width: '40vw', height: '60vh'}">
            <div class="flex flex-col gap-4">
                <span role="alert" *ngIf="moveChanged">分镜表已更新，请重新选择移动位置。</span>
                <span>它的前一个镜头</span>
                <p-select [(ngModel)]="ThePrecursorOfNewStoryboardNode1" [options]="storyboardNodeList1"
                          optionLabel="ShotNumber" placeholder="请选择前一个镜头"
                          (onChange)="moveChanged = false"></p-select>
                <div class="flex gap-4 flex-row justify-end">
                    <p-button label="确定" icon="pi pi-check" text outlined severity="primary"
                              [disabled]="!canEdit || savingNode || moveChanged" (click)="moveTheStoryboardNode()"></p-button>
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
                <p-button label="确定" icon="pi pi-check" [disabled]="!canEdit || savingNode" (click)="deleteTheStoryboard()" severity="danger" outlined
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
                <p-button label="确定" icon="pi pi-check" [disabled]="!canEdit || savingNode" (click)="deleteTheStoryboardNode()" severity="danger" outlined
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
                              (click)="initAddStoryboardNodeWindow()"
                              title="添加分镜结点" *ngIf="canEdit" [disabled]="savingNode" />
                </ng-template>

                <ng-template #center>
                    <p-iconfield>
                        <p-inputicon>
                            <i class="pi pi-search"></i>
                        </p-inputicon>
                        <input pInputText [value]="search" placeholder="搜索镜号或分镜描述" (input)="filterStoryboards($event)"
                               style="width: 14rem">
                    </p-iconfield>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="showStoryboardWindow = true; initEditStoryboardInfoWindow();"
                              title="分镜表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveStoryboardConfirmationWindow = true"
                              *ngIf="canEdit" [disabled]="savingNode" />
                    <p-button icon="pi pi-fw pi-eye" class="mr-2" severity="secondary" text title="预览"
                              (click)="previewStoryboard()" />
                    <p-button *ngIf="canEdit" icon="pi pi-check" class="mr-2" severity="secondary" text title="保存"
                              (click)="showInfoViaToast('小提示', '从你插入分镜的那一刻起，系统已经自动保存了你的分镜表')" />
                </ng-template>
            </p-toolbar>

            <div class="flex flex-wrap items-center gap-3">
                <span class="text-sm font-medium" role="status">
                    {{ revoked ? '已停止同步，请重新打开分镜表' : live?.label || loadStatus }}
                </span>
                <small *ngIf="canEdit" role="status">{{ savingNode ? '正在保存分镜…' : search ? '清空搜索后可调整顺序' :
                    movedId ? '分镜顺序已保存，镜号保持不变。' : '拖动行首的手柄调整顺序，或使用上下箭头逐个移动。顺序自动保存，镜号不变。' }}</small>
            </div>
            <p-table cdkDropList [cdkDropListDisabled]="!canSort" (cdkDropListDropped)="dropShot($event)"
                     [(first)]="first" [rowTrackBy]="trackShot" [value]="storyboardNodes" [scrollable]="true" styleClass="mt-4"
                     [class]="['h-full']" [paginator]="true" [(rows)]="pageSize" [rowsPerPageOptions]="[10, 20, 30]"
                    >
                <ng-template #header>
                    <tr>
                        <th>排序</th>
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
                    <tr cdkDrag [class.just-moved]="movedId === storyboardNode.StoryboardNodeId" [cdkDragData]="storyboardNode" cdkDragLockAxis="y" [cdkDragDisabled]="!canSort"
                        (cdkDragStarted)="dragging = true" (cdkDragEnded)="endDrag()">
                        <td>
                            <div class="sort-controls">
                                <span cdkDragHandle class="grip pi pi-bars" [class.locked]="!canSort" title="拖动调整顺序"></span>
                                <button type="button" title="上移" [attr.aria-label]="'上移镜头 ' + storyboardNode.ShotNumber"
                                    [disabled]="!canSort || storyboardNode === originalStoryboardNodes[0]"
                                    (click)="moveShot(storyboardNode, -1)"><i class="pi pi-arrow-up"></i></button>
                                <button type="button" title="下移" [attr.aria-label]="'下移镜头 ' + storyboardNode.ShotNumber"
                                    [disabled]="!canSort || storyboardNode === originalStoryboardNodes.at(-1)"
                                    (click)="moveShot(storyboardNode, 1)"><i class="pi pi-arrow-down"></i></button>
                            </div>
                            <ng-template cdkDragPreview>
                                <div class="shot-preview">镜头 {{ storyboardNode.ShotNumber }} · {{ storyboardNode.DescriptionOfTheShots }}</div>
                            </ng-template>
                        </td>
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
                        <td>
                            {{ storyboardNode.ShotNumber }}
                            <small *ngIf="live?.editorsOf(storyboardNode.StoryboardNodeId)"
                                   class="block text-primary">有人编辑</small>
                        </td>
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
                                      *ngIf="canEdit" [disabled]="savingNode"
                                      (click)="initEditStoryboardNodeWindow(storyboardNode)" />
                            <button type="button" pButton icon="pi pi-chevron-down" text
                                    *ngIf="canEdit" [disabled]="savingNode"
                                    (click)="menu.toggle($event); selectedStoryboardNodeId = storyboardNode.StoryboardNodeId"></button>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>
    `,
    styles: `
        .sync-notice { border-left: 3px solid var(--primary-color); padding: .75rem; overflow-wrap: anywhere; }
        .sync-notice p { margin: 0 0 .5rem; white-space: pre-wrap; }
        .sort-controls { display: flex; align-items: center; gap: 2px; }
        .sort-controls button, .grip { display: grid; place-items: center; min-width: 32px; min-height: 36px; border-radius: 6px; }
        .sort-controls button:not(:disabled):hover, .grip:hover { color: var(--primary-color); background: var(--surface-hover); }
        .sort-controls button:not(:disabled) { cursor: pointer; }
        .grip { cursor: grab; touch-action: none; }
        .sort-controls button:disabled, .locked { opacity: .4; cursor: default; }
        .shot-preview { max-width: 25rem; background: var(--surface-card); border: 1px solid var(--primary-color);
            color: var(--text-color); border-radius: 8px; padding: 12px; overflow: hidden; white-space: nowrap;
            text-overflow: ellipsis; box-shadow: 0 6px 20px #0002; }
        tr.just-moved { background: var(--p-highlight-background); color: var(--p-highlight-color); }
        tr.cdk-drag-placeholder { opacity: .4; outline: 2px dashed var(--primary-color); outline-offset: -2px; }
    `,
    providers: [MessageService]
})
export class EditStoryboard implements OnInit, OnDestroy {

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
                this.initInsertStoryboardNodeFront();
            }
        },
        {
            label: '在此之后插入',
            icon: 'pi pi-arrow-down-left',
            command: () => {
                this.initInsertStoryboardNodeBack();
            }
        },
        {
            label: '删除',
            icon: 'pi pi-trash',
            command: () => {
                if (this.selectedShot()) this.displayRemoveStoryboardNodeConfirmationWindow = true;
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

    private routeChanges?: Subscription;
    private session = new AbortController();
    private revision = '';
    private editorUser?: string;
    live?: LiveUpdates;
    revoked = false;
    loadStatus = '正在加载分镜…';
    savingNode = false;
    dragging = false;
    search = '';
    first = 0;
    pageSize = 10;
    movedId?: string;
    trackShot = (_: number, shot: storyboardNodes) => shot.StoryboardNodeId;

    ngOnInit() {
        this.routeChanges = this.route.queryParams.subscribe(params => {
            this.reference = returnUrl(params['reference'] || '/dashboard/StoryboardList');
            if (params['id'] === this.storyboardId.toString() && this.type === params['type']) return;
            this.endSession();
            this.session = new AbortController();
            this.search = this.revision = '';
            this.first = 0;
            this.storyboard = {};
            this.setShots([]);
            this.revoked = this.dragging = this.savingNode = false;
            this.showStoryboardWindow = this.displayRemoveStoryboardConfirmationWindow = false;
            this.closeNodeDialogs();
            this.type = params['type'];
            const id = params['id'];
            if (!['personal', 'team'].includes(this.type) || !/^[1-9][0-9]{0,19}$/.test(id)) {
                this.storyboardId = -1n;
                this.loadStatus = '分镜表参数无效';
                return;
            }
            this.storyboardId = BigInt(id);
            this.loadStatus = '正在加载分镜…';
            void this.loadBoardInfo();
            void this.loadStoryboardNodes();
        });
    }

    private endSession() {
        this.session.abort();
        this.live?.dispose();
        this.live = undefined;
    }

    ngOnDestroy() {
        this.routeChanges?.unsubscribe();
        this.endSession();
    }

    private get boardApi() {
        const scope = this.type === 'personal' ? 'user' : 'team';
        return ApiService.getApiUrl() + '/api/storyboard/' + scope + '/';
    }

    private async loadBoardInfo() {
        const { signal } = this.session;
        try {
            const response = await fetch(this.boardApi + 'storyboardInfo?storyboardId=' + this.storyboardId, {
                headers: { 'Cookies': document.cookie }, signal
            });
            const result = await response.json();
            if (signal.aborted) return;
            if (!response.ok || result.status !== 'success') {
                this.showErrorViaToast('加载失败', result.message || '无法读取分镜表信息');
                return;
            }
            this.storyboard = result.data;
            this.titleService.setTitle('正在编辑分镜表：' + this.storyboard.StoryboardName + ' - Storyline');
            this.cdr.markForCheck();
        } catch {
            if (!signal.aborted) this.showErrorViaToast('加载失败', '无法读取分镜表信息');
        }
    }

    private async fetchShots(signal: AbortSignal, revision = '') {
        const query = new URLSearchParams({ storyboardId: String(this.storyboardId) });
        if (revision) query.set('revision', revision);
        const response = await fetch(this.boardApi + 'getStoryboardNodes?' + query, {
            headers: { 'Cookies': document.cookie }, signal, cache: 'no-store'
        });
        return response.json();
    }

    async loadStoryboardNodes() {
        const { signal } = this.session;
        const live = new LiveUpdates('board', String(this.storyboardId), {
            busy: () => this.dragging || this.savingNode,
            notify: () => this.cdr.markForCheck(),
            revoked: () => this.stopEditing(),
            refresh: async readSignal => {
                const revision = this.revision;
                const result = await this.fetchShots(readSignal, revision);
                if (signal.aborted || readSignal.aborted || !live.checkLogin()) return result;
                if (result.status !== 'success' || !result.canEdit || result.editorUser !== this.editorUser) return result;
                if (this.dragging || this.savingNode || revision !== this.revision) {
                    live.refresh();
                } else if (!result.unchanged && result.revision !== revision) {
                    this.applySnapshot(result);
                }
                return result;
            }
        });
        try {
            const initial = await this.fetchShots(signal);
            if (signal.aborted || !live.checkLogin()) return;
            if (initial.status !== 'success') {
                this.loadStatus = initial.message || '无法加载分镜';
                this.showErrorViaToast('加载失败', this.loadStatus);
                return;
            }
            this.applySnapshot(initial);
            if (initial.canEdit === true) {
                this.editorUser = initial.editorUser;
                this.live = live;
                live.start(initial);
            } else {
                this.loadStatus = '只读模式';
            }
        } catch {
            if (!signal.aborted) {
                this.loadStatus = '加载失败，请重新打开分镜表';
                this.showErrorViaToast('加载失败', '请稍后再试');
            }
        } finally {
            if (this.live !== live) live.dispose();
            if (!signal.aborted) this.cdr.markForCheck();
        }
    }

    private stopEditing() {
        this.revoked = true;
        this.live?.dispose();
        this.live = undefined;
        this.displayRemoveStoryboardNodeConfirmationWindow = this.moveStoryboardNodeWindowDisplay = false;
        this.showWarnViaToast('协作已停止', '编辑权限或登录状态已变化，未提交的输入可复制保留。');
        this.cdr.markForCheck();
    }

    get canEdit() {
        return !!this.live && !this.revoked && !this.storyboard.isInTrashBin;
    }

    get canSort() {
        return this.canEdit && !this.search && !this.savingNode && this.originalStoryboardNodes.length > 1;
    }

    endDrag() {
        this.dragging = false;
        this.live?.refresh();
    }

    dropShot(event: CdkDragDrop<unknown>) {
        if (event.isPointerOverContainer) this.moveShot(event.item.data, event.currentIndex - event.previousIndex);
    }

    moveShot(shot: storyboardNodes, offset: number) {
        if (!this.canSort) return;
        const precursor = moveAfter(this.originalStoryboardNodes, shot, offset);
        if (!precursor) return;
        void this.saveNode('moveStoryboardNode', { StoryboardNodeId: shot.StoryboardNodeId, precursor }, '分镜顺序已保存', shot.StoryboardNodeId);
    }

    private async saveNode(action: string, fields: object, message: string, movedId?: string) {
        const live = this.live;
        if (!this.canEdit || this.savingNode || !live?.checkLogin()) return;
        const { signal } = this.session;
        this.savingNode = true;
        this.movedId = undefined;
        const revision = action === 'updateStoryboardNodeContent' ? this.editRevision : this.revision;
        try {
            const response = await fetch(this.boardApi + action, {
                method: 'POST', signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
                headers: { 'Content-Type': 'application/json', 'Cookies': document.cookie },
                body: JSON.stringify({ ...fields, StoryboardId: String(this.storyboardId), revision })
            });
            const data = await response.json();
            if (signal.aborted || !live.checkLogin()) return;
            if (data.code === 'forbidden') {
                this.stopEditing();
                return;
            }
            if (data.code === 'conflict') {
                this.applySnapshot(data);
                this.showWarnViaToast('分镜已更新', data.message || '请核对最新内容后重试');
                return;
            }
            if (!response.ok || data.status !== 'success') {
                this.showErrorViaToast('操作失败', data.message);
                return;
            }
            this.applySnapshot(data, true);
            live.publish(this.revision);
            this.movedId = movedId;
            if (!movedId) this.showSuccessViaToast('成功', message);
        } catch {
            if (!signal.aborted) this.showErrorViaToast('未能确认保存结果', '请核对最新分镜后再重试');
        } finally {
            if (!signal.aborted) {
                this.savingNode = false;
                this.cdr.markForCheck();
                live.refresh();
            }
        }
    }

    private closeNodeDialogs() {
        this.addStoryboardNodeWindowDisplay = this.EditStoryboardNodeWindowDisplay = false;
        this.displayRemoveStoryboardNodeConfirmationWindow = this.moveStoryboardNodeWindowDisplay = false;
        this.clearEdit();
    }

    private applySnapshot(result: { revision: string; data: storyboardNodes[] }, saved = false) {
        if (!Array.isArray(result.data) || !result.revision) throw new Error('分镜数据不完整');
        if (saved) this.closeNodeDialogs();
        this.revision = result.revision;
        this.movedId = undefined;
        this.setShots(result.data);
        // Forms hold detached drafts. Refresh references by stable ID, never by row index or shot number.
        if (this.EditStoryboardNodeWindowDisplay) this.checkEdit();
        if (this.addStoryboardNodeWindowDisplay) this.setAnchor(this.ThePrecursorOfNewStoryboardNode?.precursor);
        if (this.displayRemoveStoryboardNodeConfirmationWindow) {
            this.displayRemoveStoryboardNodeConfirmationWindow = false;
            this.showWarnViaToast('分镜已更新', '已取消删除，请重新核对镜头。');
        }
        if (this.moveStoryboardNodeWindowDisplay) {
            this.moveStoryboardNodeWindowDisplay = false;
            this.initMoveStoryboardNodeWindow();
            this.moveChanged = true;
        }
    }

    private selectedShot() {
        const shot = this.originalStoryboardNodes.find(node => node.StoryboardNodeId === this.selectedStoryboardNodeId);
        if (!shot) this.showWarnViaToast('分镜已更新', '所选镜头已不存在，请重新选择。');
        return shot;
    }

    initInsertStoryboardNodeFront() {
        const selected = this.selectedShot();
        if (selected) this.initAddStoryboardNodeWindow(selected.precursor);
    }

    protected initEditStoryboardInfoWindow() {
        void this.loadBoardInfo();
    }

    initInsertStoryboardNodeBack() {
        const selected = this.selectedShot();
        if (selected) this.initAddStoryboardNodeWindow(selected.StoryboardNodeId);
    }

    goBack() {
        window.location.href = this.reference;
    }

    addStoryboardNode() {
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
        if (!this.ThePrecursorOfNewStoryboardNode?.precursor) {
            this.showWarnViaToast('警告', '请填写前一个镜头');
            return;
        }
        this.saveNode('insertStoryboardNode', {
            ...this.NewStoryboardNode, precursor: this.ThePrecursorOfNewStoryboardNode.precursor
        }, '已成功添加分镜结点');
    }

    saveStoryboardInfo() {
        if (!this.canEdit || !this.live?.checkLogin()) return;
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
                this.showErrorViaToast('好像出了点问题', '请稍后再试');
            });
        }
    }

    showStoryboardNodeDescription() {
        let tmp = this.ThePrecursorOfNewStoryboardNode;
        if (!tmp?.precursor) {
            this.DescriptionOfTheShots = '';
        } else if (tmp.precursor === '-1') {
            this.DescriptionOfTheShots = '前面没有镜头，目前添加的是第一个镜头';
        } else if (tmp.DescriptionOfTheShots !== '') {
            this.DescriptionOfTheShots = tmp.DescriptionOfTheShots;
        } else {
            this.DescriptionOfTheShots = '这个镜头没有描述';
        }
    }

    filterStoryboards(event: Event) {
        this.search = (event.target as HTMLInputElement).value.trim();
        this.first = 0;
        this.setShots(this.originalStoryboardNodes);
    }

    private setShots(shots: storyboardNodes[]) {
        this.originalStoryboardNodes = shots;
        const visible = visibleShots(shots, this.search, this.first, this.pageSize);
        this.storyboardNodes = visible.rows;
        this.first = visible.first;
    }

    moveTheStoryboardNode() {
        const precursor = this.ThePrecursorOfNewStoryboardNode1?.precursor;
        if (!precursor) {
            this.showWarnViaToast('警告', '请选择前一个镜头');
            return;
        }
        this.saveNode('moveStoryboardNode', { StoryboardNodeId: this.selectedStoryboardNodeId, precursor }, '已成功移动镜头');
    }

    closeConfirmation() {
        this.displayRemoveStoryboardNodeConfirmationWindow = false;
    }

    deleteTheStoryboard() {
        if (!this.canEdit || !this.live?.checkLogin()) return;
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
        this.saveNode('deleteStoryboardNode', { StoryboardNodeId: this.selectedStoryboardNodeId }, '已成功删除分镜结点');
    }

    get anchorMissing() {
        return !this.ThePrecursorOfNewStoryboardNode?.precursor;
    }

    private setAnchor(precursor: string) {
        this.storyboardNodeList = anchorOptions(this.originalStoryboardNodes);
        this.ThePrecursorOfNewStoryboardNode = this.storyboardNodeList.find(node => node.precursor === precursor);
        this.showStoryboardNodeDescription();
    }

    protected initAddStoryboardNodeWindow(precursor?: string) {
        if (!this.canEdit || this.savingNode) return;
        this.manualCopy = '';
        this.NewStoryboardNode = {
            ShotNumber: '0', CameraMotion: '', Shots: '', LengthOfTime: '',
            Music: '', DescriptionOfTheShots: '', HumanAudio: '', VideoUrl: ''
        };
        this.setAnchor(precursor ?? this.originalStoryboardNodes.at(-1)?.StoryboardNodeId ?? '-1');
        this.addStoryboardNodeWindowDisplay = true;
    }

    moveChanged = false;

    initMoveStoryboardNodeWindow() {
        if (!this.canEdit || !this.selectedShot()) return;
        this.moveChanged = false;
        this.storyboardNodeList1 = anchorOptions(this.originalStoryboardNodes, this.selectedStoryboardNodeId);
        this.ThePrecursorOfNewStoryboardNode1 = undefined;
        this.moveStoryboardNodeWindowDisplay = true;
    }

    private editBase?: storyboardNodes;
    private editRevision = '';
    private latestShot?: storyboardNodes;
    editMissing = false;
    editChanged = false;
    conflicts: { label: string; remote: string }[] = [];
    manualCopy = '';

    // PrimeNG's delayed default focus can redirect a rapid edit into ShotNumber.
    focusShot(input: HTMLInputElement) {
        const dialog = input.closest('.p-dialog');
        if (dialog && !dialog.contains(document.activeElement)) input.focus();
    }

    initEditStoryboardNodeWindow(shot: storyboardNodes) {
        if (!this.canEdit || this.savingNode) return;
        this.clearEdit();
        this.editBase = { ...shot };
        this.editRevision = this.revision;
        this.NewStoryboardNode = { ...shot };
        this.EditStoryboardNodeWindowDisplay = true;
        this.live?.focus(shot.StoryboardNodeId);
    }

    clearEdit() {
        if (this.EditStoryboardNodeWindowDisplay) return;
        if (this.editBase) this.live?.focus();
        this.editBase = this.latestShot = undefined;
        this.editMissing = this.editChanged = false;
        this.conflicts = [];
        this.manualCopy = '';
    }

    private checkEdit() {
        this.latestShot = this.originalStoryboardNodes.find(node => node.StoryboardNodeId === this.editBase?.StoryboardNodeId);
        this.editMissing = !this.latestShot;
        if (this.editMissing) return;
        const { conflicts, changed } = reconcileShot(this.editBase, this.NewStoryboardNode, this.latestShot);
        this.conflicts = conflicts;
        this.editChanged = changed;
    }

    resolveEdit(keepLocal: boolean) {
        if (!this.latestShot || !this.editBase) return;
        const latest = this.latestShot;
        this.NewStoryboardNode = reconcileShot(this.editBase, this.NewStoryboardNode, latest, keepLocal).merged;
        this.editBase = { ...latest };
        this.editRevision = this.revision;
        this.manualCopy = '';
        this.checkEdit();
        this.showInfoViaToast('已更新草稿', '请核对内容，点击确定后保存。');
    }

    restoreAsNew() {
        if (!this.canEdit || this.savingNode || !this.editMissing) return;
        const { StoryboardNodeId, StoryboardId, precursor, successor, ...draft } = this.NewStoryboardNode;
        this.EditStoryboardNodeWindowDisplay = false;
        this.clearEdit();
        this.NewStoryboardNode = draft;
        this.setAnchor(precursor);
        this.addStoryboardNodeWindowDisplay = true;
    }

    async copyDraft() {
        const text = shotText(this.NewStoryboardNode);
        try {
            await navigator.clipboard.writeText(text);
            this.showSuccessViaToast('已复制', '分镜草稿已复制到剪贴板。');
        } catch {
            this.manualCopy = text;
            this.showInfoViaToast('请手动复制', '选中文本框中的草稿即可复制。');
        }
    }

    updateStoryboardNodeContent() {
        if (!this.editBase || this.editMissing || this.conflicts.length) return;
        this.saveNode('updateStoryboardNodeContent', { ...this.NewStoryboardNode, base: this.editBase }, '已成功更新镜头信息');
    }

    previewStoryboard() {
        const query = new URLSearchParams({ id: String(this.storyboardId), type: this.type, reference: this.reference });
        window.location.replace('/functions/ViewStoryboard?' + query);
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
