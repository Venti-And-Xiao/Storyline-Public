import { ChangeDetectorRef, Component, DestroyRef, HostListener, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute } from '@angular/router';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import QuillCursors from 'quill-cursors';
import { returnUrl } from '../../auth/session';
import { ScriptSession } from './script-session';
import { scriptKey } from '../../service/script.service';
import { ScriptToolbar } from './script-toolbar';

Quill.register('modules/cursors', QuillCursors, true);

@Component({
    selector: 'app-edit-script',
    standalone: true,
    imports: [ToastModule, ScriptToolbar, QuillModule],
    template: `
        <p-toast />
        <div class="card flex flex-col gap-4">
            <app-script-toolbar [session]="session" [reference]="reference" (leave)="leave($event)"
                                (save)="saveScript()" (view)="saveScriptAndGoToViewScript()" />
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
    @ViewChild(ScriptToolbar) private toolbar?: ScriptToolbar;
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
        const key = scriptKey(query.get('ScriptId'), query.get('type'));
        this.reference = returnUrl(query.get('reference') || '/dashboard/ScriptList');
        this.session?.dispose();
        this.session = undefined;
        if (!key) {
            this.invalidRoute = true;
            this.editor.disable();
            this.editor.setText('', 'silent');
            return;
        }
        this.invalidRoute = false;
        this.session = new ScriptSession(this.editor, key.id, key.scope, () => this.changes.markForCheck());
        void this.session.load();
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
            if (!event.isComposing && !this.toolbar?.showInfo) void this.saveScript();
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

    async leave(url: string) {
        if (await this.canLeave()) window.location.href = url;
    }

    async saveScriptAndGoToViewScript() {
        const session = this.session;
        if (session?.editable && await session.save(true) && !session.disposed) {
            const params = new URLSearchParams({ ScriptId: session.id, type: session.scope, reference: this.reference });
            window.location.replace('/functions/viewScript?' + params);
        }
    }

    private error(detail: string) {
        this.service.add({ severity: 'error', summary: '操作失败', detail });
    }
}
