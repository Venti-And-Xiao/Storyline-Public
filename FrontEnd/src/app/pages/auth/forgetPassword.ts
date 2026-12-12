import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import CaptchaMini from 'captcha-mini';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { NgIf } from '@angular/common';
import { md5 } from 'js-md5';
import { ApiService } from '../../layout/service/api.service';
import { AppLogo } from '../../layout/component/app.logo';

@Component({
    selector: 'app-forget-password',
    standalone: true,

    imports: [AppLogo, ButtonModule, CheckboxModule, InputTextModule, PasswordModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ToastModule, NgIf],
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
                            <span class="text-muted-color font-medium">在这里可以解决忘记密码的问题</span>
                        </div>

                        <div class="flex flex-col">
                            <div *ngIf="currentStatus === 'inputEmailAndCaptcha'">
                                <label for="email1"
                                       class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">邮箱</label>
                                <input pInputText id="Username1" type="text" placeholder="你的邮箱"
                                       class="w-full md:w-[30rem] mb-8" [(ngModel)]="email" />
                                <label for="CAPTCHA"
                                       class=" block text-surface-900 dark:text-surface-0 font-medium text-xl
                                   mb-2">验证码</label>
                                <input pInputText type="text" class="w-full md:w-[30rem] mb-3" placeholder="验证码"
                                       [(ngModel)]="captchaStrInput" (keydown.enter)="$emit('next')" />
                                <canvas id="captcha" style="width: 200px; height: 50px;"></canvas>
                            </div>
                            <div *ngIf="currentStatus === 'inputRecoveryCode'">
                                <label for="RecoveryCode"
                                       class=" block text-surface-900 dark:text-surface-0 font-medium text-xl
                                       mb-2">恢复码</label>
                                <input pInputText id="recoveryCode" type="text"
                                       placeholder="恢复码" class="w-full md:w-[30rem] mb-8"
                                       [(ngModel)]="recoveryCode" (keydown.enter)="$emit('next')" />
                            </div>
                            <div *ngIf="currentStatus === 'inputNewPassword'">
                                <label for="Password1"
                                       class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">新密码</label>
                                <input pPassword id="Password1" type="password" placeholder="新密码"
                                       class="w-full md:w-[30rem] mb-8" [(ngModel)]="password" />
                                <label for="Password2"
                                       class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">确认密码</label>
                                <input pPassword id="Password2" type="password" placeholder="确认密码"
                                       class="w-full md:w-[30rem] mb-8" [(ngModel)]="passwordConfirm"
                                       (keydown.enter)="$emit('next')" />
                            </div>
                            <div style="height: 10px"></div>
                            <button pButton type="button" label="下一步" class="w-full md:w-[30rem] mb-3"
                                    (click)="$emit('next')"></button>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <span
                                    class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">
                                    <span><a [routerLink]="['/auth/login']">想起密码了！</a></span>
                                </span>
                                <span
                                    class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">
                                    <span><a [routerLink]="['/auth/register']">诶嘿，我其实没有账号！</a></span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    animations: [
        trigger('fadeInOutRecoveryCode', [
            state('in', style({ opacity: 1 })),
            state('out', style({ opacity: 0 })),
            transition('in <=> out', [
                animate('0.5s')
            ])
        ])
    ],
    providers: [MessageService]
})
export class ForgetPassword implements AfterViewInit, OnInit {

    referer: any;

    captcha1 = new CaptchaMini();
    captchaStr = '';

    constructor(private router: Router, private route: ActivatedRoute, private service: MessageService) {
    }


    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.referer = params['referer'];
        });
    }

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
                window.location.href = '/portal';
            }
        }).catch(error => {
            alert(error);
            console.error('Error:', error);
        });
        this.currentStatus = 'inputEmailAndCaptcha';
        this.captcha1.draw(document.querySelector('#captcha'), r => {
            this.captchaStr = r;
        });
    }

    username: string = '';

    password: string = '';

    passwordConfirm: string = '';
    email: any;
    captchaStrInput: any;
    recoveryCode: any;
    currentStatus: 'inputEmailAndCaptcha' | 'inputRecoveryCode' | 'inputNewPassword' = 'inputEmailAndCaptcha';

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
        if (this.email === '') {
            this.showWarnViaToast('错误', '邮箱不能为空');
            return;
        }
        if (this.captchaStrInput !== this.captchaStr) {
            this.showWarnViaToast('错误', '验证码错误');
            this.captcha1.draw(document.querySelector('#captcha'), r => {
                this.captchaStr = r;
            });
            return;
        }
        if (this.currentStatus === 'inputEmailAndCaptcha') {
            fetch(ApiService.getApiUrl() + '/api/user/forgetPassword/getRecoverycode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: this.email
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '已发送恢复码到您的邮箱');
                    this.currentStatus = 'inputRecoveryCode';
                } else {
                    this.showErrorViaToast('错误', data.message);
                }
            }).catch(error => {
                console.error('Error:', error);
            });
        } else if (this.currentStatus === 'inputRecoveryCode') {
            if (this.recoveryCode === '') {
                this.showWarnViaToast('错误', '恢复码不能为空');
                return;
            }
            fetch(ApiService.getApiUrl() + '/api/user/forgetPassword/verifyRecoverycode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: this.email,
                    code: this.recoveryCode
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '恢复码验证成功');
                    this.currentStatus = 'inputNewPassword';
                } else {
                    this.showErrorViaToast('错误', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('错误', '网络错误');
            });
        } else if (this.currentStatus === 'inputNewPassword') {
            if (this.password === '') {
                this.showWarnViaToast('错误', '密码不能为空');
                return;
            }
            if (this.password !== this.passwordConfirm) {
                this.showWarnViaToast('错误', '两次密码不一致');
                return;
            }
            fetch(ApiService.getApiUrl() + '/api/user/forgetPassword/resetPassword', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: this.email,
                    code: this.recoveryCode,
                    password: md5(this.password),
                    passwordConfirm: md5(this.passwordConfirm)
                })
            }).then(response => response.json()).then(data => {
                if (data.status === 'success') {
                    this.showSuccessViaToast('成功', '密码重置成功');
                    this.router.navigate(['/auth/login']);
                } else {
                    this.showErrorViaToast('错误', data.message);
                }
            }).catch(error => {
                this.showErrorViaToast('错误', '网络错误');
            });
        }
    }
}