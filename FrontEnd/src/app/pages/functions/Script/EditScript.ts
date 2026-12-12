import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute } from '@angular/router';
import { Button } from 'primeng/button';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { Script } from '../../service/script.service';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import { returnUrl } from '../../auth/session';
import { ScriptSession } from './script-session';
import QuillCursors from 'quill-cursors';
import { ApiService } from '../../../layout/service/api.service';

Quill.register('modules/cursors', QuillCursors, true);

@Component({
    selector: 'app-edit-script',
    standalone: true,
    imports: [
        ToastModule,
        Button,
        Toolbar,
        Dialog,
        NgIf,
        FormsModule,
        InputText,
        Textarea,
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
                              title="剧本信息" [disabled]="!session?.editable" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveScriptConfirmationWindow = true"
                              *ngIf="session?.editable && !Script.isInTrashBin" />
                    <p-button icon="pi pi-fw pi-eye" class="mr-2" severity="secondary" text title="预览"
                              [disabled]="!session?.editable" (click)="saveScriptAndGoToViewScript()" />
                    <p-button icon="pi pi-check" class="mr-2" severity="secondary" text title="保存"
                              [disabled]="!session?.editable" (click)="saveScript()" />
                </ng-template>
            </p-toolbar>
            <div class="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-color" role="status">
                @if (!session) {
                    <span>{{ invalidRoute ? '剧本链接无效' : '正在加载剧本…' }}</span>
                } @else if (session.editable) {
                    <span class="flex items-center gap-2">
                        @switch (session.connection) {
                            @case ('connected') {
                                <i class="pi pi-users text-primary"></i> 实时协作 · {{ session.participants }} 人在线
                            }
                            @case ('connecting') { 正在连接协作服务… }
                            @case ('offline') { 协作已断开，正在重连。可继续编辑，保存时将合并更改。 }
                            @default { 未启用实时协作 }
                        }
                    </span>
                    @if (session.saves.error) {
                        <span class="text-red-500">{{ session.saves.error }}
                            <button type="button" class="underline" (click)="saveScript()">重试保存</button>
                        </span>
                    } @else {
                        <span>{{ session.saves.saving ? '正在保存…' : session.saves.dirty ? '等待自动保存' : '本地修改已保存' }}</span>
                    }
                } @else if (session.state === 'loading') {
                    <span>正在加载剧本…</span>
                } @else {
                    <span>{{ session.notice }}</span>
                    @if (session.state === 'failed') {
                        <button type="button" class="text-primary underline" (click)="openScript()">重新加载</button>
                    }
                }
            </div>
            <quill-editor (onEditorCreated)="editorCreated($event)"
                          placeholder=""
                          [modules]="quillConfig">
            </quill-editor>
        </div>
    `,
    providers: [MessageService]
})
export class EditScript {
    private changes = inject(ChangeDetectorRef);
    private destroyRef = inject(DestroyRef);
    private editor: Quill;
    session?: ScriptSession;
    invalidRoute = false;
    reference = '/dashboard/ScriptList';
    displayRemoveScriptConfirmationWindow = false;
    showScriptInfoWindow = false;
    Script: Script = { ScriptContent: '' };
    finishedOptions = [{ status: '否', value: 0 }, { status: '是', value: 1 }];
    publicOptions = this.finishedOptions;
    tempIsScriptFinished = this.finishedOptions[0];
    tempIsScriptPublic = this.publicOptions[0];
    quillConfig = {
        toolbar: [
            ['bold', 'italic', 'underline', 'strike'],
            ['blockquote', 'code-block'],
            [{ header: 1 }, { header: 2 }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ size: ['small', false, 'large', 'huge'] }],
            [{ header: [1, 2, 3, 4, 5, 6, false] }],
            [{ color: [] }, { background: [] }],
            [{ font: [] }],
            ['clean']
        ],
        cursors: true,
        history: { userOnly: true }
    };

    constructor(private service: MessageService, private route: ActivatedRoute) {}

    editorCreated(editor: Quill) {
        this.editor = editor;
        editor.root.style.fontSize = '15px';
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.openScript());
    }

    openScript() {
        const query = this.route.snapshot.queryParamMap;
        const id = query.get('ScriptId');
        const scope = query.get('type');
        this.reference = returnUrl(query.get('reference') || '/dashboard/ScriptList');
        this.session?.dispose();
        this.session = undefined;
        this.Script = { ScriptContent: '' };
        this.showScriptInfoWindow = this.displayRemoveScriptConfirmationWindow = false;
        if (!/^[1-9][0-9]{0,19}$/.test(id) || (scope !== 'personal' && scope !== 'team')) {
            this.invalidRoute = true;
            this.editor.disable();
            this.editor.setText('', 'silent');
            return;
        }
        this.invalidRoute = false;
        this.session = new ScriptSession(this.editor, id, scope, () => this.changes.markForCheck());
        void this.session.load();
        void this.loadScriptInfo();
    }

    ngOnDestroy() {
        this.session?.dispose();
    }

    @HostListener('window:focus')
    checkLogin() {
        this.session?.checkLogin();
    }

    @HostListener('window:online')
    retryAfterReconnect() {
        const session = this.session;
        if (session?.saves.dirty && session.saves.error) void session.save();
    }

    @HostListener('window:beforeunload', ['$event'])
    protectChanges(event: BeforeUnloadEvent) {
        if (this.session?.saves.dirty || this.editor?.selection.composing) {
            event.preventDefault();
            event.returnValue = true;
        }
    }

    @HostListener('document:keydown', ['$event'])
    onShortcut(event: KeyboardEvent) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && this.session?.editable) {
            event.preventDefault();
            if (!event.isComposing && !this.showScriptInfoWindow) void this.saveScript();
        }
    }

    async saveScript(showToast = true) {
        const session = this.session;
        if (!session?.editable) return false;
        const saved = await session.save(showToast);
        if (session.disposed) return false;
        if (saved && showToast) this.service.add({ severity: 'success', summary: '剧本已保存' });
        if (!saved) this.error(session.saves.error || '请先完成当前输入再保存');
        return saved;
    }

    async canLeave() {
        if (!this.session?.saves.dirty && !this.editor?.selection.composing) return true;
        return await this.saveScript(false) || confirm('修改尚未保存，离开将丢失这些修改。确定离开？');
    }

    async goBack() {
        if (await this.canLeave()) window.location.href = this.reference;
    }

    async gotoUserPanel() {
        if (await this.canLeave()) window.location.href = '/dashboard';
    }

    async saveScriptAndGoToViewScript() {
        const session = this.session;
        if (session?.editable && await session.save(true) && !session.disposed) {
            const params = new URLSearchParams({ ScriptId: session.id, type: session.scope, reference: this.reference });
            window.location.replace('/functions/viewScript?' + params);
        }
    }

    closeConfirmation() {
        this.displayRemoveScriptConfirmationWindow = false;
    }

    async deleteTheScript() {
        const session = this.session;
        if (!await this.saveScript(false) || session.disposed) return;
        const scope = session.scope === 'personal' ? 'user' : 'team';
        const url = ApiService.getApiUrl() + '/api/scripts/' + scope + '/delete';
        if (await this.request(url, { ScriptId: session.id })) window.location.href = '/dashboard/ScriptList';
    }

    async initEditScriptInfoWindow() {
        if (await this.loadScriptInfo()) {
            this.showScriptInfoWindow = true;
            this.changes.markForCheck();
        }
    }

    async saveScriptInfo() {
        const session = this.session;
        if (!session?.checkLogin()) return;
        if (!this.Script.ScriptName?.trim()) {
            this.error('剧本名称不能为空');
            return;
        }
        const result = await this.request(session.api + 'updateScriptInfo', {
            scriptId: session.id, ScriptName: this.Script.ScriptName,
            ScriptDescription: this.Script.ScriptDescription, cover: this.Script.coverUrl,
            isFinished: this.tempIsScriptFinished.value, isPublic: this.tempIsScriptPublic.value
        });
        if (result) {
            this.service.add({ severity: 'success', summary: '剧本信息已保存' });
            this.showScriptInfoWindow = false;
            this.changes.markForCheck();
        }
    }

    private async loadScriptInfo() {
        const session = this.session;
        const result = await this.request(session.api + 'getScriptInfo?scriptId=' + session.id);
        if (!result) return false;
        this.Script = { ...result.data, ScriptContent: '' };
        this.tempIsScriptFinished = this.finishedOptions[Number(!!this.Script.isFinished)];
        this.tempIsScriptPublic = this.publicOptions[Number(!!this.Script.isPublic)];
        this.changes.markForCheck();
        return true;
    }

    private async request(url: string, payload?: object) {
        const session = this.session;
        try {
            const response = await fetch(url, {
                method: payload ? 'POST' : 'GET', body: JSON.stringify(payload),
                headers: { 'Content-Type': 'application/json', Cookies: document.cookie }
            });
            const result = await response.json();
            if (session.disposed) return;
            if (result.status === 'success') return result;
            this.error(result.message);
        } catch {
            if (!session.disposed) this.error('剧本操作失败，请稍后重试');
        }
    }

    private error(detail: string) {
        this.service.add({ severity: 'error', summary: '操作失败', detail });
    }
}
