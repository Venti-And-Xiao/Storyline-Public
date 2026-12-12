import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { QuillEditorComponent } from 'ngx-quill';
import type Quill from 'quill';
import { Subscription } from 'rxjs';
import { returnUrl } from '../../auth/session';
import { scriptContent, scriptKey, ScriptKey } from '../../service/script.service';
import { ScriptToolbar } from './script-toolbar';

@Component({
    selector: 'app-view-script',
    imports: [Toast, ScriptToolbar, QuillEditorComponent],
    template: `
        <p-toast />
        <div class="card flex flex-col gap-4">
            <app-script-toolbar [preview]="script" [previewEditable]="canEdit()" [reference]="reference" (leave)="goTo($event)" />
            <quill-editor (onEditorCreated)="editorCreated($event)" placeholder=""
                          [modules]="quillConfig" [readOnly]="true" theme="bubble" />
        </div>
    `,
    providers: [MessageService]
})
export class ViewScript implements OnInit, OnDestroy {
    script?: ScriptKey;
    reference: string;
    readonly canEdit = signal(false);
    readonly quillConfig = { toolbar: false };
    private request?: AbortController;
    private routeChanges?: Subscription;
    private editor?: Quill;

    constructor(private messages: MessageService, private route: ActivatedRoute) {}

    ngOnInit() {
        this.routeChanges = this.route.queryParamMap.subscribe(params => {
            this.reference = returnUrl(params.get('reference') || '/dashboard/ScriptList');
            const key = scriptKey(params.get('ScriptId'), params.get('type'));
            if (key && key.id === this.script?.id && key.scope === this.script.scope) return;
            this.request?.abort();
            this.script = key;
            this.canEdit.set(false);
            this.editor?.setText('', 'silent');
            if (!key) this.messages.add({ severity: 'error', summary: '剧本参数无效' });
            else void this.load();
        });
    }

    ngOnDestroy() {
        this.routeChanges?.unsubscribe();
        this.request?.abort();
    }

    goTo(url: string) { window.location.href = url; }

    editorCreated(editor: Quill) {
        this.editor = editor;
        editor.disable();
        editor.root.style.fontSize = '15px';
        void this.load();
    }

    private async load() {
        const editor = this.editor;
        if (!this.script || !editor) return;
        this.request?.abort();
        const { signal } = this.request = new AbortController();
        try {
            const result = await scriptContent(this.script, signal);
            if (signal.aborted) return;
            if (result.status !== 'success') throw new Error(result.message || '剧本内容加载失败');
            editor.setContents(editor.clipboard.convert({ html: result.data ?? '' }), 'silent');
            this.canEdit.set(result.canEdit === true);
        } catch (error) {
            if (!signal.aborted) this.messages.add({
                severity: 'error', summary: '加载失败', detail: error instanceof Error ? error.message : '请稍后重试'
            });
        }
    }
}
