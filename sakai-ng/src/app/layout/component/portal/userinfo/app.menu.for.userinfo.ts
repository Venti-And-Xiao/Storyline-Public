import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem.for.userinfo';
import { ButtonModule } from 'primeng/button';
import { visible } from 'ansi-colors';


@Component({
    selector: 'app-user-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule, ButtonModule],
    template: `
        <ul class="layout-menu">
            <ng-container>
                <div class="flex flex-col gap-4">
                    <div class="gap-1"></div>
                    <div class="flex flex-col gap-4">
                        <div class="flex gap-6">
                            <img src="{{avatar}}" alt="avatar" style="width: 6rem; height: 6rem; border-radius: 50%;">
                            <div class="flex flex-col gap-2">
                                <div style="height:0.5rem;"></div>
                                <div class="flex gap-2 items-center">
                                    <span class="text-lg">{{ name }}</span>
                                    <i class="pi pi-verified" style="color: #2e78cc;" *ngIf="role === '导演'"></i>
                                </div>
                                <span class="text-base text-gray-400">
                                    <i class="pi pi-fw pi-venus" style="color: var(--primary-color);"
                                       *ngIf="sex === '女'"></i>
                                    <i class="pi pi-fw pi-mars" style="color: var(--primary-color);"
                                       *ngIf="sex === '男'"></i>
                                    <i class="pi pi-question" style="color: var(--primary-color);"
                                       *ngIf="sex === '未知' || sex === '' || sex === null"></i>
                                </span>
                            </div>
                        </div>
                        <div class=" flex items-center">
                            <button pButton pRipple type="button" label="编辑个人信息" icon="pi pi-pencil"
                                    class="w-full p-button" (click)="editUserInfo()" *ngIf="userId === yourId">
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
                            <div class="flex gap-2 items-center">
                                <i class="pi pi-fw pi-comments"></i>
                                <span class=" text-base text-gray-400">{{ QQ }}</span>
                            </div>
                            <div class="flex gap-2 items-center">
                                <i class="pi pi-fw pi-envelope"></i>
                                <span class="text-base text-gray-400">{{ email }}</span>
                            </div>
                            <div class="flex gap-2 items-center">
                                <i class="pi pi-fw pi-phone"></i>
                                <span class="text-base text-gray-400">{{ phone }}</span>
                            </div>
                            <div class="flex gap-2 items-center">
                                <i class="pi pi-fw pi-whatsapp"></i>
                                <span class="text-base text-gray-400">{{ wechat }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </ng-container>
        </ul> `
})
export class AppMenu implements AfterViewInit {
    model: MenuItem[] = [];

    avatar: string = 'https://tvax3.sinaimg.cn/large/008pCFvqgy1hxx54hnfiwj31jl1jldqf.jpg';
    name: string = '张三';
    role: string = '导演';
    QQ: string = '123456789';
    email: string = 'user@example.com';
    phone: string = '123456789';
    wechat: string = 'wechat123';

    sex: string = '未知';

    isFollowed: boolean = false;

    yourId: string | null = null;

    userId: string | null = null;

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
        });
        fetch('http://127.0.0.1:5000/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.yourId = data.uid.toString();
        }).catch(error => {
            console.error('Error:', error);
        });
        fetch('http://127.0.0.1:5000/api/user/getFollowing?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.result === true || data.result === false) {
                this.isFollowed = data.result;
            } else {
                window.location.href = '/login';
            }
        });
        fetch('http://127.0.0.1:5000/api/user/getUserInfo?uid=' + this.userId, {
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
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngAfterViewInit(): void {

    }

    editUserInfo() {
        window.location.href = '/dashboard/userinfo';
    }

    protected readonly visible = visible;

    followUser() {
        fetch('http://127.0.0.1:5000/api/user/follow?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            alert('关注成功');
            window.location.reload();
        });
    }

    unfollowUser() {
        fetch('http://127.0.0.1:5000/api/user/unfollow?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            alert('取消关注成功');
            window.location.reload();
        });
    }
}
