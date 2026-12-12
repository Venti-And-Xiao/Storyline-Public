import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { Title } from '@angular/platform-browser';
import { Tag } from 'primeng/tag';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-search',
    standalone: true,
    imports: [FormsModule, TableModule, SelectModule, CommonModule, ToastModule, Tag, Button, Dialog, RouterLink, InputText],
    template: `
        <p-toast />
        <form class="card flex flex-wrap items-center w-full gap-4" (ngSubmit)="search()">
            <p-select [options]="categories" optionLabel="label" name="category" [(ngModel)]="category"
                      (onChange)="resetResults()" ariaLabel="搜索类别"></p-select>
            <input pInputText type="search" name="keyword" [placeholder]="'搜索' + category.label"
                   [(ngModel)]="keyword" class="w-full sm:w-80" aria-label="搜索关键字">
            <p-button type="submit" label="搜索" icon="pi pi-search"></p-button>
        </form>
        <div class="card" *ngIf="loading" role="status">正在搜索…</div>
        <div class="card flex flex-col gap-4" *ngIf="searchCompleted">
            <div class="font-semibold text-xl">搜索结果</div>
            <p *ngIf="!results.length" role="status">没有找到匹配的结果。</p>
            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true" *ngIf="category.kind === 'user'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                    <ng-template pTemplate="body" let-user>
                        <tr>
                            <td>{{ user.uid }}</td>
                            <td>
                                <div class="flex items-center gap-2">
                                    <img src="{{ user.avatar }}" alt="avatar"
                                         style="width: 2rem; height: 2rem; border-radius: 50%;">
                                    <span>{{ user.username }}</span>
                                </div>
                            </td>
                            <td>
                                <p-button label="查看" icon="pi pi-eye"
                                          class="p-button-rounded p-button-success" [routerLink]="['/details/UsrDetail']" [queryParams]="{userId: user.uid}"></p-button>
                            </td>
                        </tr>
                    </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true"  *ngIf="category.kind === 'crew'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-crew>
                    <tr>
                        <td>{{ crew.teamId }}</td>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ crew.teamAvatar }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ crew.teamName }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                      class="p-button-rounded p-button-success" [routerLink]="['/details/teamDetails']" [queryParams]="{teamid: crew.teamId}"></p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true"  *ngIf="category.kind === 'inspiration'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-inspiration>
                    <tr>
                        <td>{{ inspiration.topic }}</td>
                        <td>
                            <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                               *ngFor="let tag of inspiration.tags"></p-tag>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ inspiration.content }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                      class="p-button-rounded p-button-success" (click)="initViewInspirationWindow(inspiration)"></p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-dialog header="浏览灵感" [(visible)]="displayViewInspirationDialog"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardName" class="p-d-block text-lg">标题</label>
                    <input pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationTopic" disabled>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="editInspirationContent" disabled
                              [style]="{ height: '6vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardTags" class="p-d-block text-lg">标签</label>
                    <div class="flex gap-2">
                        <p-tag value="{{ tag.tag }}" class="cursor-pointer"
                               *ngFor="let tag of editInspirationTags"></p-tag>
                    </div>
                </div>
            </div>
            </p-dialog>

            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true"  *ngIf="category.kind === 'storyline'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-storyline>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ storyline.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ storyline.StorylineName }}</span>
                            </div>
                        </td>
                        <td>{{ storyline.StorylineDescription }}</td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                    class="p-button-rounded p-button-success" [routerLink]="['/functions/ViewStoryline']"
                                    [queryParams]="{storylineId: storyline.StorylineId, type: storyline.type, reference: '/dashboard/StorylineList'}">
                            </p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true"  *ngIf="category.kind === 'script'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-script>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ script.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ script.ScriptName }}</span>
                            </div>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ script.Description }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                [routerLink]="['/functions/viewScript']"
                                [queryParams]="{ScriptId: script.ScriptId, type: script.type, reference: '/dashboard/ScriptList'}">
                            </p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>

            <p-table [value]="results" [paginator]="true" [rows]="10" [rowsPerPageOptions]="[5,10,20]"
                     [scrollable]="true"  *ngIf="category.kind === 'storyboard'">
                <ng-template pTemplate="header">
                    <tr>
                        <th *ngFor="let col of category.columns">
                            {{ col }}
                        </th>
                    </tr>
                </ng-template>

                <ng-container>
                <ng-template pTemplate="body" let-storyboard>
                    <tr>
                        <td>
                            <div class="flex items-center gap-2">
                                <img src="{{ storyboard.cover }}" alt="avatar"
                                     style="width: 2rem; height: 2rem; border-radius: 50%;">
                                <span>{{ storyboard.StoryboardName }}</span>
                            </div>
                        </td>
                        <td>
                            <div style="width:350px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                <span>{{ storyboard.Description }}</span>
                            </div>
                        </td>
                        <td>
                            <p-button label="查看" icon="pi pi-eye"
                                [routerLink]="['/functions/ViewStoryboard']"
                                [queryParams]="{id: storyboard.StoryboardId, type: storyboard.type, reference: '/dashboard/StoryboardList'}">
                            </p-button>
                        </td>
                    </tr>
                </ng-template>
                </ng-container>
            </p-table>
        </div>
    `,
    providers: [MessageService]
})
export class Search implements OnInit, OnDestroy {
    readonly categories = [
        { kind: 'user', label: '用户', endpoint: '/api/user/SearchUser', columns: ['UID', '用户名', '操作'] },
        { kind: 'crew', label: '剧组', endpoint: '/api/teams/search', columns: ['Team ID', '剧组名', '操作'] },
        { kind: 'inspiration', label: '灵感', endpoint: '/api/user/inspiration/search', columns: ['灵感名字', '灵感标签', '内容', '操作'] },
        { kind: 'storyline', label: '故事线', endpoint: '/api/storyline/search', columns: ['故事线名称', '内容', '操作'] },
        { kind: 'script', label: '剧本', endpoint: '/api/script/search', columns: ['剧本名称', '剧本内容', '操作'] },
        { kind: 'storyboard', label: '分镜', endpoint: '/api/storyboard/search', columns: ['分镜名称', '分镜内容', '操作'] }
    ];
    category = this.categories[0];
    keyword = '';
    results: any[] = [];
    searchCompleted = false;
    loading = false;
    private request?: AbortController;

    editInspirationTags: { tag: string }[] = [];
    editInspirationTopic = '';
    editInspirationContent = '';
    displayViewInspirationDialog = false;

    constructor(private service: MessageService, private titleService: Title) {}

    ngOnInit() {
        this.titleService.setTitle('搜索 - Storyline');
    }

    ngOnDestroy() {
        this.request?.abort();
    }

    resetResults() {
        this.request?.abort();
        this.request = undefined;
        this.results = [];
        this.searchCompleted = false;
        this.loading = false;
        this.displayViewInspirationDialog = false;
    }

    async search() {
        this.resetResults();
        const keyword = this.keyword.trim();
        if (!keyword) {
            this.service.add({ severity: 'warn', summary: '提示', detail: '请输入搜索关键字' });
            return;
        }
        const controller = new AbortController();
        this.request = controller;
        this.loading = true;
        try {
            const response = await fetch(ApiService.getApiUrl() + this.category.endpoint, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json', 'Cookies': document.cookie },
                body: JSON.stringify({ keyword }),
                signal: controller.signal
            });
            const data = await response.json();
            if (controller.signal.aborted) return;
            if (!response.ok || data.status !== 'success' || !Array.isArray(data.result)) {
                this.service.add({ severity: 'error', summary: '搜索失败', detail: data.message || '请稍后重试' });
                return;
            }
            this.results = data.result;
            this.searchCompleted = true;
        } catch {
            if (!controller.signal.aborted) {
                this.service.add({ severity: 'error', summary: '搜索失败', detail: '请稍后重试' });
            }
        } finally {
            if (this.request === controller) {
                this.request = undefined;
                this.loading = false;
            }
        }
    }

    initViewInspirationWindow(item: any) {
        this.displayViewInspirationDialog = true;
        this.editInspirationTags = item.tags;
        this.editInspirationTopic = item.topic;
        this.editInspirationContent = item.content;
    }
}
