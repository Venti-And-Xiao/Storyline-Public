import { Component, OnInit } from '@angular/core';
import { MessageServiceForComponent } from '../../service/sendMessage';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute } from '@angular/router';
import { Button } from 'primeng/button';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { Script } from '../../service/script.service';
import { NgIf } from '@angular/common';
import { DataViewModule } from 'primeng/dataview';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { Select } from 'primeng/select';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import * as Y from 'yjs';
import { QuillBinding } from 'y-quill';
import { WebsocketProvider } from 'y-websocket';
import QuillCursors from 'quill-cursors';
import { ApiService } from '../../../layout/service/api.service';

@Component({
    selector: 'app-edit-storyline',
    standalone: true,
    imports: [
        ToastModule,
        Button,
        Toolbar,
        Dialog,
        NgIf,
        FormsModule,
        DataViewModule,
        InputText,
        InputTextarea,
        Select,
        QuillModule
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

        <p-dialog header="剧本信息" [(visible)]="showScriptInfoWindow" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '50%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>剧本名称（必填）</span>
                    <input pInputText type="text" [(ngModel)]="Script.ScriptName" placeholder="剧本名称"
                           style="width: 32rem;">
                    <span>剧本描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="Script.ScriptDescription" placeholder=""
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
                        <p-button label="保存" icon="pi pi-check" (click)="saveScriptInfo()"></p-button>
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
                    <span class="text-base mr-2">编辑剧本：{{ Script.ScriptName }}</span>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="initEditScriptInfoWindow();"
                              title="剧本表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveScriptConfirmationWindow = true"
                              *ngIf="!Script.isInTrashBin" />
                    <p-button icon="pi pi-fw pi-eye" class="mr-2" severity="secondary" text title="预览"
                              (click)="saveScriptAndGoToViewScript()" />
                    <p-button icon="pi pi-check" class="mr-2" severity="secondary" text title="保存"
                              (click)="saveScript()" />
                </ng-template>
            </p-toolbar>
            <div style="height: 0.1em"></div>
            <!--            <textarea pTextarea rows="40" cols="30" [(ngModel)]="Script.ScriptContent"-->
            <!--                      placeholder="要写些什么内容好呢？……"></textarea>-->
            <quill-editor (onEditorCreated)="editorCreated($event)"
                          placeholder=""
                          [modules]="quillConfig">
            </quill-editor>
        </div>
    `,
    providers: [MessageService]
})
export class EditScript implements OnInit {
    ScriptId: any;
    ScriptType: any;
    displayRemoveScriptConfirmationWindow: boolean = false;
    showScriptWindow: boolean;
    ydoc: any;
    ytext: any;
    binding: any;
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
    editor: Quill | undefined;
    showScriptInfoWindow: boolean = false;
    tempIsScriptFinished: { status: string; value: number; } = { status: '', value: 0 };
    tempIsScriptPublic: { status: string; value: number; } = { status: '', value: 0 };
    finishedOptions: any[] | undefined = [{ status: '否', value: 0 }, { status: '是', value: 1 }];
    publicOptions: any[] | undefined = [{ status: '否', value: 0 }, { status: '是', value: 1 }];
    reference: any;
    quill: any;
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
        cursors: true,
        history: {
            // Local undo shouldn't undo changes
            // from remote users
            userOnly: true
        },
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
    scriptContent: any;
    avatar: string;
    uid: any;
    private username: any;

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
        this.route.queryParams.subscribe(params => {
            this.ScriptId = params['ScriptId'];
            this.ScriptType = params['type'];         // 个人剧本或者团队剧本
            this.reference = params['reference'];
        });
        Quill.register('modules/cursors', QuillCursors);
        this.loadScriptInfo();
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
                    scriptId: this.ScriptId
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('删除成功', '剧本已成功删除');
                    this.displayRemoveScriptConfirmationWindow = false;
                    window.location.href = '/dashboard/ScriptList';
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
                    window.location.href = '/dashboard/ScriptList';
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
        this.saveScript(false);
        window.location.href = this.reference;
    }

    saveScript(isShowToast: boolean = true) {
        console.log(this.editor.root.innerHTML);
        if (this.editor.root.innerHTML == undefined || this.editor.root.innerHTML === '') {
            if (isShowToast) {
                this.showInfoViaToast('信息', '剧本内容为空');
            }
            return;
        }
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/updateScriptContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    Content: this.editor.root.innerHTML.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    if (isShowToast) {
                        this.showSuccessViaToast('保存成功', '剧本内容已成功保存');
                    }
                } else {
                    this.showErrorViaToast('保存失败', '剧本内容保存失败');
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本内容保存失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/updateScriptContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    Content: this.editor.root.innerHTML.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    if (isShowToast) {
                        this.showSuccessViaToast('保存成功', '剧本内容已成功保存');
                    }
                } else {
                    this.showErrorViaToast('保存失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本内容保存失败');
            });
        }
    }

    loadScript() {
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/getScriptContent?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.editor.root.innerHTML = data.data;
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本内容加载失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/getScriptContent?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.editor.root.innerHTML = data.data;
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本内容加载失败');
            });
        }
    }

    gotoUserPanel() {
        this.saveScript(false);
        window.location.href = '/dashboard';
    }

    saveScriptInfo() {
        if (this.Script.ScriptName === '') {
            this.showErrorViaToast('保存失败', '剧本名称不能为空');
            return;
        }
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

    loadScriptInfo() {
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/getScriptInfo?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.Script.ScriptName = data.data.ScriptName;
                    this.Script.ScriptDescription = data.data.ScriptDescription;
                    this.Script.coverUrl = data.data.coverUrl;
                    this.Script.isFinished = data.data.isFinished;
                    this.Script.isPublic = data.data.isPublic;
                    this.Script.isInTrashBin = data.data.isInTrashBin;
                    console.log(this.Script);
                    this.tempIsScriptFinished = this.finishedOptions[Number(this.Script.isFinished)];
                    this.tempIsScriptPublic = this.publicOptions[Number(this.Script.isPublic)];
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本信息加载失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/getScriptInfo?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.Script.ScriptName = data.data.ScriptName;
                    this.Script.ScriptDescription = data.data.ScriptDescription;
                    this.Script.coverUrl = data.data.coverUrl;
                    this.Script.isFinished = data.data.isFinished;
                    this.Script.isPublic = data.data.isPublic;
                    this.Script.isInTrashBin = data.data.isInTrashBin;
                    this.tempIsScriptFinished = this.finishedOptions[Number(this.Script.isFinished)];
                    this.tempIsScriptPublic = this.publicOptions[Number(this.Script.isPublic)];
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本信息加载失败');
            });
        }
    }


    editorCreated(editor: Quill) {
        this.editor = editor;
        const style = document.createElement('style');
        style.innerHTML = `
            .ql-editor {
                font-size: 15px; /* 设置默认字体大小 */
            }
        `;
        document.head.appendChild(style);
        this.ydoc = new Y.Doc();
        this.ytext = this.ydoc.getText('quill');
        // fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
        //     method: 'GET',
        //     headers: {
        //         'Content-Type': 'application/json',
        //         'Cookies': document.cookie
        //     }
        // }).then(response => response.json()).then(data => {
        //     if (data.status === 'failed' && data.message === '未登录') {
        //         window.location.href = '/login?redirectUrl=' + window.location.href;
        //     } else {
        //         this.uid = data.uid.toString();
        //         this.username = data.username;
        //         const cursorsModule = editor.getModule('cursors') as any;
        //         cursorsModule.createCursor(this.uid, this.username, 'blue');
        //     }
        //     console.log('Avatar:', this.avatar);
        // }).catch(error => {
        //     console.error('Error:', error);
        // });
        this.loadScript();
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/getScriptInfo?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    const ScriptName = data.data.ScriptName;
                    const provider = new WebsocketProvider(
                        ApiService.getWsUrl(),
                        ScriptName.toString(),
                        this.ydoc
                    );
                    this.binding = new QuillBinding(this.ytext, this.editor, provider.awareness);
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本信息加载失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/getScriptInfo?scriptId=' + this.ScriptId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    const ScriptName = data.data.ScriptName;
                    const provider = new WebsocketProvider(
                        ApiService.getWsUrl(),
                        ScriptName.toString(),
                        this.ydoc
                    );
                    this.binding = new QuillBinding(this.ytext, this.editor, provider.awareness);
                } else {
                    this.showErrorViaToast('加载失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('加载失败', '剧本信息加载失败');
            });
        }
        // 定时保存（三十秒一次）
        setInterval(() => {
            this.saveScript(false);
            console.log('自动保存');
        }, 30000);
    }

    saveScriptAndGoToViewScript() {
        if (this.ScriptType === 'personal') {
            fetch(ApiService.getApiUrl() + '/api/script/personal/updateScriptContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    Content: this.editor.root.innerHTML.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    window.location.replace('/functions/viewScript?ScriptId=' + this.ScriptId + '&type=' + this.ScriptType + '&reference=' + this.reference);
                } else {
                    this.showErrorViaToast('保存失败', '剧本内容保存失败');
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本内容保存失败');
            });
        } else if (this.ScriptType === 'team') {
            fetch(ApiService.getApiUrl() + '/api/script/team/updateScriptContent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                },
                body: JSON.stringify({
                    scriptId: this.ScriptId,
                    Content: this.editor.root.innerHTML.toString()
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    window.location.href = '/functions/viewScript?ScriptId=' + this.ScriptId + '&type=' + this.ScriptType + '&reference=' + this.reference;
                } else {
                    this.showErrorViaToast('保存失败', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('保存失败', '剧本内容保存失败');
            });
        }
    }
}
