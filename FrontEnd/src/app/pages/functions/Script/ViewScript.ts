import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { returnUrl } from '../../auth/session';
import { MessageServiceForComponent } from '../../service/sendMessage';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { Script } from '../../service/script.service';
import { NgIf } from '@angular/common';
import { DataViewModule } from 'primeng/dataview';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Select } from 'primeng/select';
import Quill from 'quill';
import { QuillEditorComponent } from 'ngx-quill';
import { ApiService } from '../../../layout/service/api.service';

@Component({
    selector: 'app-view-script',
    standalone: true,
    imports: [
        ToastModule,
        RouterLink,
        Button,
        Toolbar,
        Dialog,
        NgIf,
        FormsModule,
        DataViewModule,
        InputText,
        Textarea,
        Select,
        QuillEditorComponent
    ],
    template: `
        <p-toast />

        <p-dialog header="确认" [(visible)]="displayRemoveScriptConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除剧本？</span>
            </div>
            <ng-template #footer>
                <p-button label="不！" icon="pi pi-times" (click)="closeConfirmation()" text severity="secondary" />
                <p-button label="没错！" icon="pi pi-check" (click)="deleteTheScript()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <p-dialog header="剧本信息" [(visible)]="showScriptInfoWindow" modal="modal"
                  [style]="{width: '38rem', height: '50%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>剧本名称（必填）</span>
                    <input pInputText type="text" [(ngModel)]="Script.ScriptName" placeholder="剧本名称"
                           style="width: 32rem;">
                    <span>剧本描述（必填）</span>
                    <textarea pTextarea type="text" [(ngModel)]="Script.ScriptDescription" placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>封面图片url</span>
                    <input pInputText type="text" [(ngModel)]="Script.coverUrl" placeholder="封面图片url"
                           style="width: 32rem;">
                    <span>是否完成</span>
                    <p-select [(ngModel)]="tempIsScriptFinished" [options]="finishedOptions"
                              optionLabel="status"
                              placeholder="{{ Script.isFinished? '是': '否' }}"
                              [style]="{width: '32rem'}" />
                    <span>是否公开</span>
                    <p-select [(ngModel)]="tempIsScriptPublic" [options]="publicOptions"
                              optionLabel="status"
                              placeholder="{{ Script.isPublic? '是': '否' }}" [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="saveScriptInfo()"
                                  *ngIf="!Script.isInTrashBin"></p-button>
                    </div>
                </div>
            </div>
        </p-dialog>

        <div class="card flex flex-col gap-4">
            <p-toolbar>
                <ng-template #start>
                    <p-button icon="pi pi-fw pi-arrow-left" class="mr-2" severity="secondary" text
                              (click)="goBack()"
                              title="返回上一个页面" />
                    <p-button icon="pi pi-fw pi-home" class="mr-2" severity="secondary" text
                              (click)="gotoUserPanel()"
                              title="返回到用户面板" />
                </ng-template>

                <ng-template #center>
                    <span class="text-base mr-2">浏览剧本：{{ Script.ScriptName }}</span>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="initEditScriptInfoWindow();"
                              title="剧本表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveScriptConfirmationWindow = true"
                              *ngIf="!Script.isInTrashBin && (isAdminInTeam === true || PermissionName === '编剧' || isOwner === true)" />
                    <p-button icon="pi pi-fw pi-pencil" class="mr-2" severity="secondary" text title="编辑"
                              [routerLink]="['/functions/editScript']"
                              [queryParams]="{ ScriptId: ScriptId, type: ScriptType, reference: reference }"
                              *ngIf="canEdit && !Script.isInTrashBin" />
                </ng-template>
            </p-toolbar>
            <div style="height: 0.1em"></div>
            <!--            <textarea pTextarea rows="40" cols="30" [(ngModel)]="Script.ScriptContent" disabled-->
            <!--                      placeholder="要写些什么内容好呢？……"></textarea>-->
            <quill-editor (onEditorCreated)="editorCreated($event)"
                          placeholder=""
                          [modules]="quillConfig" [readOnly]="true" [theme]="'bubble'"></quill-editor>
        </div>
    `,
    providers: [MessageService]
})
export class ViewScript implements OnInit, OnDestroy {
    ScriptId: any;
    ScriptType: any;
    displayRemoveScriptConfirmationWindow: boolean = false;
    showScriptWindow: boolean;
    Script: Script = {
        ScriptId: BigInt(0),
        ScriptName: '',
        ScriptDescription: '',
        coverUrl: '',
        isInTrashBin: false,
        isFinished: false,
        isPublic: false,
        ScriptContent: ''
    };
    showScriptInfoWindow: boolean = false;
    tempIsScriptFinished: { status: string; value: number; } = { status: '', value: 0 };
    tempIsScriptPublic: { status: string; value: number; } = { status: '', value: 0 };
    finishedOptions: any[] | undefined = [{ status: '否', value: 0 }, { status: '是', value: 1 }];
    publicOptions: any[] | undefined = [{ status: '否', value: 0 }, { status: '是', value: 1 }];
    reference: string;
    PermissionName: any;
    isAdminInTeam: any;
    isOwner: any;
    private changes = inject(ChangeDetectorRef);
    canEdit = false;
    readonly quillConfig = { toolbar: false };
    private preview?: AbortController;
    private routeChanges?: Subscription;
    editor: Quill | undefined;

    constructor(private messageService: MessageServiceForComponent, private service: MessageService, private route: ActivatedRoute) {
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

    ngOnInit() {
        this.routeChanges = this.route.queryParams.subscribe(params => {
            this.reference = returnUrl(params['reference'] || '/dashboard/ScriptList');
            if (this.preview && this.ScriptId === params['ScriptId'] && this.ScriptType === params['type']) return;

            this.preview?.abort();
            this.preview = undefined;
            this.ScriptId = params['ScriptId'];
            this.ScriptType = params['type'];
            this.canEdit = false;
            this.isOwner = false;
            this.isAdminInTeam = false;
            this.PermissionName = undefined;
            this.Script = { ScriptContent: '', isInTrashBin: true };
            this.showScriptInfoWindow = false;
            this.displayRemoveScriptConfirmationWindow = false;
            this.editor?.setText('', 'silent');

            if (!['team', 'personal'].includes(this.ScriptType) || !/^[0-9]+$/.test(this.ScriptId)) {
                this.showErrorViaToast('加载失败', '剧本参数无效');
                return;
            }
            this.preview = new AbortController();
            this.loadScriptInfo();
            if (this.editor) this.loadScript();
        });
    }

    ngOnDestroy() {
        this.routeChanges?.unsubscribe();
        this.preview?.abort();
    }

    closeConfirmation() {
        this.displayRemoveScriptConfirmationWindow = false;
    }

    deleteTheScript() {
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/scripts/user/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    ScriptId: this.ScriptId
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('删除成功', '剧本已成功删除');
                    this.displayRemoveScriptConfirmationWindow = false;
                    window.location.href = this.reference;
                } else {
                    this.showErrorViaToast('删除失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('删除失败', '剧本删除失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/scripts/team/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    ScriptId: this.ScriptId
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('删除成功', '剧本已成功删除');
                    this.displayRemoveScriptConfirmationWindow = false;
                    window.location.href = this.reference;
                } else {
                    this.showErrorViaToast('删除失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('删除失败', '剧本删除失败');
            });
        }
    }

    initEditScriptInfoWindow() {
        this.showScriptInfoWindow = true;
        this.loadScriptInfo();
    }

    goBack() {
        window.location.href = this.reference;
    }

    async loadScript() {
        const signal = this.preview?.signal;
        const editor = this.editor;
        if (!signal || signal.aborted || !editor) return;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/script/' + this.ScriptType +
                '/getScriptContent?scriptId=' + this.ScriptId, { headers: { 'Cookies': document.cookie }, signal });
            const data = await response.json();
            if (signal.aborted || editor !== this.editor) return;
            if (!response.ok || data.status !== 'success') {
                this.showErrorViaToast('加载失败', data.message || '剧本内容加载失败');
                return;
            }
            editor.setContents(editor.clipboard.convert({ html: data.data ?? '' }), 'silent');
            this.canEdit = data.canEdit === true;
            this.changes.markForCheck();
        } catch {
            if (!signal.aborted) this.showErrorViaToast('加载失败', '剧本内容加载失败');
        }
    }

    gotoUserPanel() {
        window.location.href = '/dashboard';
    }

    saveScriptInfo() {
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/updateScriptInfo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    ScriptName: this.Script.ScriptName,
                    ScriptDescription: this.Script.ScriptDescription,
                    cover: this.Script.coverUrl,
                    isFinished: this.tempIsScriptFinished.value,
                    isPublic: this.tempIsScriptPublic.value
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('保存成功', '剧本信息已成功保存');
                    this.showScriptInfoWindow = false;
                } else {
                    this.showErrorViaToast('保存失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本信息保存失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/updateScriptInfo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    ScriptName: this.Script.ScriptName,
                    ScriptDescription: this.Script.ScriptDescription,
                    cover: this.Script.coverUrl,
                    isFinished: this.tempIsScriptFinished.value,
                    isPublic: this.tempIsScriptPublic.value
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('保存成功', '剧本信息已成功保存');
                    this.showScriptInfoWindow = false;
                } else {
                    this.showErrorViaToast('保存失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本信息保存失败');
            });
        }
    }

    async loadScriptInfo() {
        const signal = this.preview?.signal;
        if (!signal || signal.aborted) return;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/script/' + this.ScriptType +
                '/getScriptInfo?scriptId=' + this.ScriptId, { headers: { 'Cookies': document.cookie }, signal });
            const data = await response.json();
            if (signal.aborted) return;
            if (!response.ok || data.status !== 'success') {
                this.showErrorViaToast('加载失败', data.message || '剧本信息加载失败');
                return;
            }
            const info = data.data;
            this.Script.ScriptName = info.ScriptName;
            this.Script.ScriptDescription = info.ScriptDescription;
            this.Script.coverUrl = info.coverUrl;
            this.Script.isFinished = info.isFinished;
            this.Script.isPublic = info.isPublic;
            this.Script.isInTrashBin = info.isInTrashBin;
            this.tempIsScriptFinished = this.finishedOptions[Number(info.isFinished)];
            this.tempIsScriptPublic = this.publicOptions[Number(info.isPublic)];
            this.isOwner = this.ScriptType === 'personal' && info.isOwner === true;
            this.isAdminInTeam = this.ScriptType === 'team' && info.isAdminInTeam === true;
            this.PermissionName = this.ScriptType === 'team' ? info.PermissionName : undefined;
            this.changes.markForCheck();
        } catch {
            if (!signal.aborted) this.showErrorViaToast('加载失败', '剧本信息加载失败');
        }
    }

    editorCreated(editor: Quill) {
        this.editor = editor;
        editor.disable();
        editor.root.style.fontSize = '15px';
        this.loadScript();
    }
}
