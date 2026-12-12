import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { LayoutService } from '../../layout/service/layout.service';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-portal',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
        <div class="grid grid-cols-12 gap-8" *ngIf="isLogin">
            <div class="col-span-12 lg:col-span-6 xl:col-span-3"
                 routerLink="/dashboard/ScriptList"
                 style="cursor: pointer;">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">剧本</span>
                            <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ scriptCountAll }}
                            </div>
                        </div>
                        <div class="flex items-center justify-center bg-orange-100 dark:bg-orange-400/10 rounded-border"
                             style="width: 2.5rem; height: 2.5rem">
                            <i class="pi pi-list text-orange-500 !text-xl"></i>
                        </div>
                    </div>
                    <span class="text-muted-color">还有</span>
                    <span class="text-primary font-medium"> {{ scriptCountUnfinished }} </span>
                    <span class="text-muted-color">份剧本待完成</span>
                </div>
            </div>
            <div class="col-span-12 lg:col-span-6 xl:col-span-3"
                 routerLink="/dashboard/StoryboardList" style="cursor: pointer;">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">分镜表</span>
                            <div
                                class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ storyboardCountAll }}
                            </div>
                        </div>
                        <div class="flex items-center justify-center bg-cyan-100 dark:bg-cyan-400/10 rounded-border"
                             style="width: 2.5rem; height: 2.5rem">
                            <i class="pi pi-table text-cyan-500 !text-xl"></i>
                        </div>
                    </div>
                    <span class="text-muted-color">还有</span>
                    <span class="text-primary font-medium"> {{ storyboardCountUnfinished }} </span>
                    <span class="text-muted-color">份未完成</span>
                </div>
            </div>
            <div class="col-span-12 lg:col-span-6 xl:col-span-3"
                 routerLink="/dashboard/StorylineList" style="cursor: pointer;">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-4">故事线</span>
                            <div
                                class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ storylineCountAll }}
                            </div>
                        </div>
                        <div class="flex items-center justify-center bg-purple-100 dark:bg-purple-400/10 rounded-border"
                             style="width: 2.5rem; height: 2.5rem">
                            <i class="pi pi-fw pi-align-right text-purple-500 !text-xl"></i>
                        </div>
                    </div>
                    <span class="text-muted-color">还有</span>
                    <span class="text-primary font-medium"> {{ storylineCountUnfinished }} </span>
                    <span class="text-muted-color">未完成</span>
                </div>
            </div>
        </div>
        <div class="card" *ngIf="loading" role="status">正在加载…</div>
        <div class="card" *ngIf="loadFailed" role="alert">
            加载失败，请稍后重试。
            <button type="button" class="text-primary" (click)="loadCounts()">重试</button>
        </div>
        <div class="flex items-center justify-center w-full" *ngIf="!isLogin && !loading && !loadFailed">
            <div class="card flex flex-col items-center justify-center" style="width: 97%; min-height: calc(100dvh - 12rem)">
                <!-- 如果是日间模式 -->
                <img
                    src="/assets/img/emoji_light.png"
                    alt="Storyline" class="w-fit" *ngIf="!layoutService.isDarkTheme()" />
                <!-- 如果是夜间模式 -->
                <img
                    src="/assets/img/emoji_dark.png"
                    alt="Storyline" class="w-fit" *ngIf="layoutService.isDarkTheme()" />
                <div class="text-center mt-4">
                    <span class="text-2xl">等会儿，你还没有登录呢！</span>
                </div>
            </div>
        </div>
    `
})
export class Portal implements OnInit {
    storyboardCountAll: any;
    storyboardCountUnfinished: any;
    scriptCountAll: any;
    scriptCountUnfinished: any;
    storylineCountAll: any;
    storylineCountUnfinished: any;
    isLogin = false;
    loading = false;
    loadFailed = false;

    constructor(private titleService: Title, public layoutService: LayoutService) {
    }

    ngOnInit() {
        this.titleService.setTitle('Storyline | 新一代影视故事线设计系统');
        this.loadCounts();
    }

    async loadCounts() {
        this.loadFailed = false;
        if (!document.cookie.split(';').some(cookie => cookie.trim().startsWith('token='))) return;
        this.loading = true;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/countAllThings', {
                headers: { 'Cookies': document.cookie }
            });
            const data = await response.json();
            if (data.status === 'failed' && data.message === '未登录') {
                document.cookie = 'token=; Max-Age=0; path=/;';
                window.location.href = '/login';
                return;
            }
            if (!response.ok || data.status !== 'success') {
                this.loadFailed = true;
                return;
            }
            this.isLogin = true;
            this.storyboardCountAll = data.storyboardCountAll;
            this.storyboardCountUnfinished = data.storyboardCountUnfinished;
            this.scriptCountAll = data.scriptCountAll;
            this.scriptCountUnfinished = data.scriptCountUnfinished;
            this.storylineCountAll = data.storylineCountAll;
            this.storylineCountUnfinished = data.storylineCountUnfinished;
        } catch {
            this.loadFailed = true;
        } finally {
            this.loading = false;
        }
    }
}
