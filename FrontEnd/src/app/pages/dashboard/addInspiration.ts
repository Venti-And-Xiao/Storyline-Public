import { Component, OnInit } from '@angular/core';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { ButtonDirective } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { MultiSelect } from 'primeng/multiselect';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-add-inspiration',
    standalone: true,
    imports: [
        InputText,
        Textarea,
        ButtonDirective,
        FormsModule,
        MultiSelect,
        ToastModule
    ],
    template: `
        <p-toast />
        <div class="card">
            <div class="mb-4">
                <div class="font-semibold text-xl">添加灵感</div>
            </div>
            <div class="flex flex-col gap-4">
                <span class="text-lg">标题（必填）</span>
                <input pInputText type="text" class="w-10/12" placeholder="标题" [disabled]="saving" [(ngModel)]="title" />
                <span class="text-lg">内容（必填）</span>
                <textarea pTextarea type="text" class="w-10/12" style="height: 60vh" placeholder="内容"
                          [disabled]="saving" [(ngModel)]="content"></textarea>
                <span class="text-lg">标签</span>
                <p-multiselect class="w-10/12" [options]="multiselectYourTags" [(ngModel)]="multiselectSelectedTags"
                               [disabled]="saving" placeholder="选择标签" optionLabel="tag" display="comma" [filter]="true">
                    <ng-template #selecteditems let-Tags>
                        @for (tag of Tags; track tag.tagid) {
                            <div
                                class="inline-flex items-center py-1 px-2 bg-primary text-primary-contrast rounded-border mr-2">
                                <div>{{ tag.tag }}</div>
                            </div>
                        }
                    </ng-template>
                    <ng-template #item let-tag>
                        <div class="flex items-center">
                            <div>{{ tag.tag }}</div>
                        </div>
                    </ng-template>
                </p-multiselect>
            </div>
            <div class="flex gap-4 mt-4">
                <button pButton type="button" label="添加" severity="success" [disabled]="saving || !title.trim() || !content.trim()" (click)="addInspiration()"></button>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class AddInspiration implements OnInit {
    multiselectYourTags: { tagid: number, tag: string }[] = [];
    multiselectSelectedTags: { tagid: number, tag: string }[] = [];
    title = '';
    content = '';
    saving = false;

    constructor(private service: MessageService) {
    }

    ngOnInit(): void {
        this.listInspirationType();
    }

    showErrorViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'error', summary: summary, detail: detail });
    }

    showSuccessViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'success', summary: summary, detail: detail });
    }

    listInspirationType() {
        fetch(ApiService.getApiUrl() + '/api/user/inspirationTag/list', {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.multiselectYourTags = data.data;
            } else {
                this.showErrorViaToast('获取标签失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('获取标签失败', error);
        });
    }

    addInspiration() {
        if (this.saving || !this.title.trim() || !this.content.trim()) return;
        this.saving = true;
        fetch(ApiService.getApiUrl() + '/api/user/inspiration/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                title: this.title,
                content: this.content,
                selectedTags: (this.multiselectSelectedTags ?? []).map(tag => tag.tagid)
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.title = '';
                this.content = '';
                this.multiselectSelectedTags = [];
                this.showSuccessViaToast('添加成功', '灵感添加成功');
            } else {
                this.showErrorViaToast('添加失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('添加失败', error);
        }).finally(() => this.saving = false);
    }
}
