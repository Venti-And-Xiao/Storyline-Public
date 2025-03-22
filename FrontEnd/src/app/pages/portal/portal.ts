import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { LayoutService } from '../../layout/service/layout.service';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-portal',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="grid grid-cols-12 gap-8" *ngIf="isLogin">
            <div class="col-span-12 lg:col-span-6 xl:col-span-3"
                 (click)="window.location.href = '/dashboard/ScriptList'"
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
                 (click)="window.location.href = '/dashboard/StoryboardList'" style="cursor: pointer;">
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
                 (click)="window.location.href = '/dashboard/StorylineList'" style="cursor: pointer;">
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
        <!-- 使下面的图像在整个页面中居中 -->
        <div class=" flex items-center justify-center w-full" *ngIf="!isLogin" id="not-login">
            <div class="card flex flex-col items-center justify-center h-full" style="width: 97%">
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
export class Portal implements AfterViewInit, OnInit {
    storyboardCountAll: any;
    storyboardCountUnfinished: any;
    scriptCountAll: any;
    scriptCountUnfinished: any;
    storylineCountAll: any;
    storylineCountUnfinished: any;
    isLogin: boolean = false;

    constructor(private titleService: Title, public layoutService: LayoutService) {
    }

    ngOnInit() {
        this.titleService.setTitle('Storyline | 新一代影视故事线设计系统');
        fetch(ApiService.getApiUrl() + '/api/user/countAllThings', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboardCountAll = data.storyboardCountAll;
            this.storyboardCountUnfinished = data.storyboardCountUnfinished;
            this.scriptCountAll = data.scriptCountAll;
            this.scriptCountUnfinished = data.scriptCountUnfinished;
            this.storylineCountAll = data.storylineCountAll;
            this.storylineCountUnfinished = data.storylineCountUnfinished;
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngAfterViewInit(): void {
        let cookies = document.cookie.split(';');
        let cookieMap = new Map<string, string>();
        cookies.forEach(cookie => {
            let [key, value] = cookie.split('=');
            if (key && value) {
                cookieMap.set(key.trim(), value.trim());
            }
        });
        if (cookieMap.has('token')) {
            fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                console.log(data);
                if (data.status === 'success') {
                    this.isLogin = true;
                    console.log('Login success');
                } else {
                    console.log('Login failed');
                    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                    window.location.href = '/login';
                }
            }).catch(error => {
                console.error('Error:', error);
            });
        }
        document.getElementById('not-login')!.style.height = '10rem';
        document.getElementById('not-login')!.style.height = document.getElementsByClassName('layout-main')[0]!.clientHeight - 30 + 'px';
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        document.getElementById('not-login')!.style.height = '10rem';
        document.getElementById('not-login')!.style.height = document.getElementsByClassName('layout-main')[0]!.clientHeight - 30 + 'px';
    }

    protected readonly window = window;
}
