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
import { Dialog } from 'primeng/dialog';
import { AppLogo } from '../../layout/component/app.logo';

@Component({
    selector: 'app-register',
    standalone: true,

    imports: [AppLogo, ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ToastModule, Dialog],
    template: `
        <app-floating-configurator />
        <p-toast />
        <p-dialog header="提示" [(visible)]="displayCannotRegister" [breakpoints]="{ '960px': '75vw' }"
                  [style]="{ width: '30vw' }" [modal]="true">
            <p class="leading-normal m-0">
                很抱歉，为了响应浦东新区网安支队的要求，暂不开放注册功能。请您谅解。
            </p>
            <ng-template #footer>
                <p-button label="好的！" (click)="close()" />
            </ng-template>
        </p-dialog>


        <p-dialog header="提示" [(visible)]="displayCannotRegister1" [breakpoints]="{ '960px': '75vw' }"
                  [style]="{ width: '30vw' }" [modal]="true">
            <p class="leading-normal m-0">
                真的很抱歉，这真的是为了响应浦东新区网安支队的要求，暂不开放注册功能。请您谅解。
            </p>
            <ng-template #footer>
                <p-button label="响应要求" (click)="close()" />
            </ng-template>
        </p-dialog>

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

                            <label for="email"
                                   class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">邮箱</label>
                            <input pInputText id="email" type="text" placeholder="你的邮箱"
                                   class="w-full md:w-[30rem] mb-8" [(ngModel)]="email" />

                            <label for="password1"
                                   class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">密码</label>
                            <p-password id="password1" [(ngModel)]="password" placeholder="你的密码" [toggleMask]="true"
                                        styleClass="w-full md:w-[30rem] mb-8" [fluid]="true"
                                        [feedback]="false"></p-password>

                            <label for="password2"
                                   class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">确认密码</label>
                            <p-password id="password2" [(ngModel)]="passwordConfirm" placeholder="请再次输入密码"
                                        [toggleMask]="true"
                                        styleClass="mb-4" [fluid]="true" [feedback]="false"></p-password>

                            <button pButton type="button" label="注册" class="w-full"
                                    (click)="$emit('register')"></button>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <span
                                    class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">
                                    <span><a [routerLink]="['/auth/login']">已有账号？</a></span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class Register implements AfterViewInit, OnInit {

    referer: any;
    displayCannotRegister: boolean = false;
    digitalCannotRegisterPage: number = 1;

    constructor(private router: Router, private route: ActivatedRoute, private service: MessageService) {
    }


    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.referer = returnUrl(params['referer']);
        });
    }

    ngAfterViewInit() {
        // 如果存在token，则跳转到首页
        this.digitalCannotRegisterPage = 1;
        fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                window.location.href = '/portal';
            } else {
                if (ApiService.isProduction()) {
                    this.displayCannotRegister = true;
                }
            }
        }).catch(error => {
            alert(error);
            console.error('Error:', error);
        });
    }

    username: string = '';

    password: string = '';

    passwordConfirm: string = '';
    email: string = '';
    displayCannotRegister1: boolean = false;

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

    $emit(someEvent: string) {
        if (ApiService.isProduction()) {
            if (this.digitalCannotRegisterPage === 1) {
                this.displayCannotRegister = true;
                this.digitalCannotRegisterPage = 2;
                return;
            } else {
                this.displayCannotRegister1 = true;
                this.digitalCannotRegisterPage = 1;
                return;
            }
        }
        // 获取用户名和密码
        const username = this.username;
        // username must be characters or numbers
        if (!/^[a-zA-Z0-9]{1,}$/.test(username)) {
            this.showWarnViaToast('用户名格式错误', '用户名只能包含字母和数字');
            return;
        }
        let password = this.password;
        let passwordConfirm = this.passwordConfirm;
        // 密码必须大于等于6位，且必须包含字母和数字
        if (!/^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,}$/.test(password)) {
            this.showWarnViaToast('密码格式错误', '密码必须包含字母和数字，且长度不得小于6位');
            return;
        }
        if (password !== passwordConfirm) {
            this.showWarnViaToast('两次密码不一致', '请检查两次输入的密码是否一致');
            return;
        }
        password = md5(password);
        passwordConfirm = md5(passwordConfirm);
        fetch(ApiService.getApiUrl() + '/api/user/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password,
                passwordConfirm: passwordConfirm,
                email: this.email
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                // 注册成功
                fetch(ApiService.getApiUrl() + '/api/user/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }).then(response => response.json()).then(data => {
                    if (data.status === 'success') {
                        saveSession(data.token, username, false);
                        window.location.href = this.referer;
                    } else {
                        // 登录失败
                        this.showWarnViaToast('登录失败', data.message);
                    }
                }).catch(error => {
                    console.error('Error:', error);
                });
            } else {
                // 登录失败
                this.showWarnViaToast('注册失败', data.message);
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    close() {
        this.displayCannotRegister = false;
        this.displayCannotRegister1 = false;
    }
}
