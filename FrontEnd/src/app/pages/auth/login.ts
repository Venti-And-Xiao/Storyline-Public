import { returnUrl, saveSession } from './session';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { md5 } from 'js-md5';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ApiService } from '../../layout/service/api.service';
import { AppLogo } from '../../layout/component/app.logo';

@Component({
    selector: 'app-login',
    standalone: true,

    imports: [AppLogo, ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ToastModule],
    template: `
        <app-floating-configurator />
        <p-toast />
        <div
            class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
            <div class="flex flex-col items-center justify-center">
                <div
                    style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20"
                         style="border-radius: 53px">
                        <div class="text-center mb-8">
                            <div class="layout-topbar-logo flex items-center justify-center">
                                <svg appLogo width="60" height="60"></svg>
                            </div>
                            <div style="width: 0.3rem;"></div>
                            <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">欢迎使用Storyline
                            </div>
                            <span class="text-muted-color font-medium">需要登录以继续使用</span>
                        </div>

                        <div>
                            <label for="Username1"
                                   class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">用户名</label>
                            <input pInputText id="Username1" type="text" placeholder="你的用户名"
                                   class="w-full md:w-[30rem] mb-8" [(ngModel)]="username" />

                            <label for="password1"
                                   class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">密码</label>
                            <p-password id="password1" [(ngModel)]="password" placeholder="你的密码" [toggleMask]="true"
                                        styleClass="mb-4" [fluid]="true" [feedback]="false"
                                        (keydown.enter)="$emit('login')"></p-password>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <div class="flex items-center">
                                    <p-checkbox [(ngModel)]="checked" id="rememberme1" binary class="mr-2"></p-checkbox>
                                    <label for="rememberme1" (click)="checked = !checked"
                                           class="text-muted-color">7日免登录</label>
                                </div>
                                <span
                                    class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">
                                    <span><a routerLink="/auth/register"
                                             [queryParams]="{ referer: referer }">注册</a></span>
                                    &nbsp;
                                    <span><a routerLink="/auth/forgetPassword">忘记密码</a></span>
                                </span>
                            </div>
                            <button pButton type="button" label="登录" class="w-full" (click)="$emit('login')"></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class Login implements AfterViewInit, OnInit {

    referer: string = '';

    constructor(private router: Router, private route: ActivatedRoute, private service: MessageService) {
    }

    ngOnInit() {
        const referer = this.route.snapshot.queryParams['referer'] || document.referrer;
        this.referer = returnUrl(referer);
    }

    // 当页面加载时，判断是否存在Cookie
    ngAfterViewInit() {
        // 如果存在token，则跳转到首页
        fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                window.location.href = this.referer;
            }
        }).catch(error => {
            alert(error);
            console.error('Error:', error);
        });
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

    username: string = '';

    password: string = '';

    checked: boolean = false;

    $emit(someEvent: string) {
        // 获取用户名和密码
        const username = this.username;
        let password = this.password;
        // @ts-ignore
        const rememberMe = this.checked;
        if (username === '' && password === '') {
            this.showErrorViaToast('错误', '用户名和密码不能为空');
            // 点击username1输入框
            // @ts-ignore
            document.getElementById('Username1').focus();
            return;
        } else if (password === '') {
            this.showErrorViaToast('错误', '密码不能为空');
            // 点击password1输入框
            // @ts-ignore
            document.getElementById('password1').focus();
            return;
        }
        // 对password进行加密
        password = md5(password);
        // 发送POST请求到ApiService.getApiUrl()/api/user/login，请求体为JSON格式的{username: username, password: password, rememberMe: rememberMe}
        fetch(ApiService.getApiUrl() + '/api/user/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: username, password: password, rememberMe: rememberMe })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                saveSession(data.token, username, rememberMe);
                window.location.href = this.referer;
            } else {
                // 登录失败
                this.showWarnViaToast('错误', data.message);
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }
}