import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { visible } from 'ansi-colors';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../service/api.service';


@Component({
    selector: 'app-user-menu',
    standalone: true,
    imports: [CommonModule, RouterModule, ButtonModule, ToastModule],
    template: `
        <p-toast />
        <ul class="layout-menu">
            <ng-container>
                <div class="flex flex-col gap-4">
                    <div class="gap-1"></div>
                    <div class="flex flex-col gap-4">
                        <div class="flex gap-6 items-center">
                            <img src="{{avatar}}" alt="avatar" style="width: 6rem; height: 6rem; border-radius: 50%;">
                            <div class="flex flex-col gap-1">
                                <div class="flex gap-2 items-center">
                                    <span class="text-lg">{{ name }}</span>
                                    <i class="pi pi-verified" style="color: #2e78cc;" *ngIf="isVerified"
                                       title="已认证"></i>
                                    <i class="pi pi-verified" style="color: #0cd1d1;"
                                       *ngIf="isWebmaster || hasJudgingPermission || hasPermissionManagePermission"
                                       title="Storyline内部人员"></i>
                                </div>
                                <span class="text-base text-gray-400">{{ username }}</span>
                            </div>
                        </div>
                        <div class=" flex items-center" *ngIf="yourId !== '-1'">
                            <button pButton pRipple type="button" label="编辑个人信息" icon="pi pi-pencil"
                                    class="w-full p-button" (click)="editUserInfo()"
                                    *ngIf="userId === yourId && yourId !== '-1'">
                            </button>
                            <button pButton pRipple type="button" label="关注" icon="pi pi-check"
                                    class="w-full p-button" (click)="followUser()"
                                    *ngIf="userId !== yourId && !isFollowed">
                            </button>
                            <button pButton pRipple type="button" label="取消关注" icon="pi pi-times"
                                    class="w-full p-button" (click)="unfollowUser()"
                                    *ngIf="userId !== yourId && isFollowed">
                            </button>
                        </div>
                    </div>
                    <hr class="border-gray-200" style="margin-bottom: 0.1rem; margin-top: 0.2rem;">
                    <div class="flex flex-col gap-2">
                        <div class="flex items-center text-lg" style="margin-bottom: 0.1rem">个人信息</div>
                        <div class="flex flex-col gap-2" style="margin-left: 1rem;">
                            <div class="flex gap-2 items-center"
                                 *ngIf="location !== 'unknown' && location !== '' && location !== null">
                                <svg viewBox="0 0 16 16" version="1.1" aria-hidden="true" class="pi-fw">
                                    <path
                                        d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z"></path>
                                </svg>
                                <span class="text-base text-gray-400">{{ location }}</span>
                            </div>
                            <div class=" flex gap-2 items-center" *ngIf="QQ !== 'unknown' && QQ !== '' && QQ !== null">
                                <svg t="1738160050305" class="pi-fw" viewBox="0 0 1024 1024" version="1.1"
                                     xmlns="http://www.w3.org/2000/svg" p-id="1501">
                                    <path
                                        d="M824.8 613.2c-16-51.4-34.4-94.6-62.7-165.3C766.5 262.2 689.3 112 511.5 112 331.7 112 256.2 265.2 261 447.9c-28.4 70.8-46.7 113.7-62.7 165.3-34 109.5-23 154.8-14.6 155.8 18 2.2 70.1-82.4 70.1-82.4 0 49 25.2 112.9 79.8 159-26.4 8.1-85.7 29.9-71.6 53.8 11.4 19.3 196.2 12.3 249.5 6.3 53.3 6 238.1 13 249.5-6.3 14.1-23.8-45.3-45.7-71.6-53.8 54.6-46.2 79.8-110.1 79.8-159 0 0 52.1 84.6 70.1 82.4 8.5-1.1 19.5-46.4-14.5-155.8z"
                                        p-id="1502"></path>
                                </svg>
                                <span class=" text-base text-gray-400">{{ QQ }}</span>
                            </div>
                            <div class="flex gap-2 items-center"
                                 *ngIf="email !== 'unknown' && email !== '' && email !== null">
                                <i class="pi pi-fw pi-envelope" title="邮箱"></i>
                                <span class="text-base text-gray-400">{{ email }}</span>
                            </div>
                            <div class="flex gap-2 items-center"
                                 *ngIf="phone !== 'unknown' && phone !== '' && phone !== null">
                                <i class="pi pi-fw pi-phone" title="电话"></i>
                                <span class="text-base text-gray-400">{{ phone }}</span>
                            </div>
                            <div class="flex gap-2 items-center"
                                 *ngIf="wechat !== 'unknown' && wechat !== '' && wechat !== null">
                                <svg t="1738160340701" class="pi-fw" viewBox="0 0 1024 1024" version="1.1"
                                     xmlns="http://www.w3.org/2000/svg" p-id="3323">
                                    <path
                                        d="M690.1 377.4c5.9 0 11.8 0.2 17.6 0.5-24.4-128.7-158.3-227.1-319.9-227.1C209 150.8 64 271.4 64 420.2c0 81.1 43.6 154.2 111.9 203.6 5.5 3.9 9.1 10.3 9.1 17.6 0 2.4-0.5 4.6-1.1 6.9-5.5 20.3-14.2 52.8-14.6 54.3-0.7 2.6-1.7 5.2-1.7 7.9 0 5.9 4.8 10.8 10.8 10.8 2.3 0 4.2-0.9 6.2-2l70.9-40.9c5.3-3.1 11-5 17.2-5 3.2 0 6.4 0.5 9.5 1.4 33.1 9.5 68.8 14.8 105.7 14.8 6 0 11.9-0.1 17.8-0.4-7.1-21-10.9-43.1-10.9-66 0-135.8 132.2-245.8 295.3-245.8z m-194.3-86.5c23.8 0 43.2 19.3 43.2 43.1s-19.3 43.1-43.2 43.1c-23.8 0-43.2-19.3-43.2-43.1s19.4-43.1 43.2-43.1z m-215.9 86.2c-23.8 0-43.2-19.3-43.2-43.1s19.3-43.1 43.2-43.1 43.2 19.3 43.2 43.1-19.4 43.1-43.2 43.1z"
                                        p-id="3324"></path>
                                    <path
                                        d="M866.7 792.7c56.9-41.2 93.2-102 93.2-169.7 0-124-120.8-224.5-269.9-224.5-149 0-269.9 100.5-269.9 224.5S540.9 847.5 690 847.5c30.8 0 60.6-4.4 88.1-12.3 2.6-0.8 5.2-1.2 7.9-1.2 5.2 0 9.9 1.6 14.3 4.1l59.1 34c1.7 1 3.3 1.7 5.2 1.7 2.4 0 4.7-0.9 6.4-2.6 1.7-1.7 2.6-4 2.6-6.4 0-2.2-0.9-4.4-1.4-6.6-0.3-1.2-7.6-28.3-12.2-45.3-0.5-1.9-0.9-3.8-0.9-5.7 0.1-5.9 3.1-11.2 7.6-14.5zM600.2 587.2c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9c0 19.8-16.2 35.9-36 35.9z m179.9 0c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9c-0.1 19.8-16.2 35.9-36 35.9z"
                                        p-id="3325"></path>
                                </svg>
                                <span class="text-base text-gray-400">{{ wechat }}</span>
                            </div>
                            <div class="flex gap-2 items-center">
                                <i class="pi pi-fw pi-venus" title="性别"
                                   *ngIf="sex === '女'"></i>
                                <i class="pi pi-fw pi-mars" title="性别"
                                   *ngIf="sex === '男'"></i>
                                <i class="pi pi-question" title="性别"
                                   *ngIf="sex === '未知' || sex === '' || sex === null || sex === 'unknown'"></i>
                                <span class="text-base text-gray-400"> {{ sex }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-container>
        </ul>
    `,
    providers: [MessageService]
})
export class AppMenu implements AfterViewInit, OnInit {
    model: MenuItem[] = [];

    avatar: string = 'https://tvax3.sinaimg.cn/large/008pCFvqgy1hxx54hnfiwj31jl1jldqf.jpg';
    name: string = '张三';
    role: string = '导演';
    QQ: string = '123456789';
    email: string = 'user@example.com';
    phone: string = '123456789';
    wechat: string = 'wechat123';
    username: string | undefined;
    location: string = 'Vienna, Austria';
    sex: string = '未知';
    isVerified: boolean = false;

    isFollowed: boolean = false;

    yourId: string | null = null;

    userId: string | null = null;
    isWebmaster: boolean = false;
    hasPermissionManagePermission: boolean = false;
    hasJudgingPermission: boolean = false;

    constructor(private route: ActivatedRoute, private service: MessageService) {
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

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
        });
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success' && data.username !== 'unknown') {
                this.yourId = data.uid.toString();
            } else {
                this.yourId = '-1';
            }
            console.log(this.yourId);
            if (this.yourId !== '-1') {
                fetch(ApiService.getApiUrl() + '/api/user/getFollowing?uid=' + this.userId, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    }
                }).then(response => response.json()).then(data => {
                    if (data.result === true || data.result === false) {
                        this.isFollowed = data.result;
                    }
                });
            }
            fetch(ApiService.getApiUrl() + '/api/user/getUserInfo?uid=' + this.userId, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Cookies': document.cookie
                }
            }).then(response => response.json()).then(data => {
                this.avatar = data.avatar;
                this.name = data.name;
                this.role = '导演';
                this.QQ = data.QQ;
                this.email = data.email;
                this.phone = data.phone;
                this.wechat = data.wechat;
                this.sex = data.sex;
                this.username = data.username;
                this.location = data.location;
                this.isVerified = data.isVerified;
                this.isWebmaster = data.isWebmaster;
                this.hasPermissionManagePermission = data.hasPermissionManagePermission;
                this.hasJudgingPermission = data.hasJudgingPermission;
                console.log(this.isWebmaster);
                console.log(this.hasPermissionManagePermission);
                console.log(this.hasJudgingPermission);
            }).catch(error => {
                console.error('Error:', error);
            });
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngAfterViewInit(): void {

    }

    editUserInfo() {
        window.location.href = '/usr/userinfo';
    }

    protected readonly visible = visible;


    followUser() {
        if (this.userId === this.yourId) {
            alert('不能关注自己');
            return;
        }
        fetch(ApiService.getApiUrl() + '/api/user/follow?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '关注成功');
                window.location.reload();
            } else {
                this.showErrorViaToast('错误', '不能关注自己');
            }
        });
    }

    unfollowUser() {
        if (this.userId === this.yourId) {
            this.showErrorViaToast('错误', '不能取消关注自己');
            return;
        }
        fetch(ApiService.getApiUrl() + '/api/user/unfollow?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('成功', '取消关注成功');
                window.location.reload();
            } else {
                this.showErrorViaToast('错误', '取消关注失败');
            }
        });
    }
}
