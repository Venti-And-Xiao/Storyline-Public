import { Component, OnInit } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { InputText } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { md5 } from 'js-md5';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

type ProfileSection = 'basic' | 'picture' | 'contact';

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        Button,
        InputText,
        FormsModule,
        DialogModule,
        ButtonModule,
        Select,
        ToastModule
    ],
    template: `
        <p-toast />

        <p-dialog header="删除账号" [(visible)]="deleteUserWindowDisplay" modal="modal"
                  [style]="{width: '30vw', height: '40vh'}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
                <div class="flex flex-col gap-2">
                    <label for="deletePassword">密码</label>
                    <input pInputText id="deletePassword" type="password" [(ngModel)]="password" autocomplete="current-password" />
                    <label for="deletePasswordAgain">确认密码</label>
                    <input pInputText id="deletePasswordAgain" type="password" autocomplete="off" [(ngModel)]="passwordAgain" />
                </div>
                <div class="flex flex-row-reverse md:flex-row gap-2">
                    <p-button label="确定" icon="pi pi-check" (onClick)="runDeleteUser()" class="p-button-text" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="deleteUserWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改邮箱" [(visible)]="ChangeEmailWindowDisplay" modal="modal"
                  [style]="{width: '32vw'}" [class]="{'h-full': true, 'flex': true, 'flex-col': true}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
                <div class="flex flex-col gap-2 w-full">
                    <div class="flex gap-2 w-full">
                        <input pInputText type="text" [(ngModel)]="newEmail" autocomplete="off" class="w-3/4" />
                        <button pButton type="button" label="发送" class="p-button-text w-1/4"
                                (click)="sendVerifyCode()"></button>
                    </div>
                    <label for="verifyCode">验证码</label>
                    <input pInputText type="text" autocomplete="off" [(ngModel)]="verifyCode" />
                </div>
                <div class="flex flex-col md:items-end gap-8">
                    <div class="flex flex-row-reverse md:flex-row gap-2">
                        <p-button label="确定" icon="pi pi-check" (onClick)="runChangeEmail()" class="p-button-text" />
                        <p-button label="取消" icon="pi pi-times" (onClick)="ChangeEmailWindowDisplay = false"
                                  class="p-button-text" />
                    </div>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改用户名" [(visible)]="ChangeUsernameWindowDisplay" modal="modal"
                  [style]="{width: '30vw'}" [class]="{'h-full': true, 'flex': true, 'flex-col': true}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
                <div class="flex flex-col gap-2">
                    <label for="newUsername">新用户名</label>
                    <input pInputText type="text" [(ngModel)]="newUsername" autocomplete="off" />
                </div>
                <div class="flex flex-col md:items-end gap-8">
                    <div class="flex flex-row-reverse md:flex-row gap-2">
                        <p-button label="确定" icon="pi pi-check" (onClick)="runChangeUsername()"
                                  class="p-button-text" />
                        <p-button label="取消" icon="pi pi-times" (onClick)="ChangeUsernameWindowDisplay = false"
                                  class="p-button-text" />
                    </div>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="修改密码" [(visible)]="ChangePasswordWindowDisplay" modal="modal"
                  [style]="{width: '30vw'}" [class]="{'h-full': true, 'flex': true, 'flex-col': true}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
                <div class="flex flex-col gap-2">
                    <label for="oldPassword">旧密码</label>
                    <input pInputText type="password" [(ngModel)]="oldPassword" autocomplete="off" />
                    <label for="newPassword">新密码</label>
                    <input pInputText type="password" [(ngModel)]="newPassword" autocomplete="off" />
                    <label for="newPasswordAgain">确认密码</label>
                    <input pInputText type="password" [(ngModel)]="newPasswordAgain" autocomplete="off" />
                </div>
                <div class="flex flex-col md:items-end gap-8">
                    <div class="flex flex-row-reverse md:flex-row gap-2">
                        <p-button label="确定" icon="pi pi-check" (onClick)="runChangePassword()"
                                  class="p-button-text" />
                        <p-button label="取消" icon="pi pi-times" (onClick)="ChangePasswordWindowDisplay = false"
                                  class="p-button-text" />
                    </div>
                </div>
            </div>
        </p-dialog>

        <div class="card flex gap-4">
            <div>
                <img [src]="profile.picture.avatar" alt="avatar" class="rounded-full w-24 h-24" />
            </div>
            <div class="flex flex-col gap-4">
                <div class="text-xl"></div>
                <div class="text-xl">{{ profile.basic.name }}</div>
                <div class="text-lg">{{ email }}</div>
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">个人基本信息</div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="username1">用户名</label>
                    <input pInputText id="username1" class="displayTextarea" type="text" [(ngModel)]=username
                           disabled />
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="name1">艺名（必填）</label>
                    <input pInputText id="name1" type="text" [(ngModel)]="profile.basic.name" />
                </div>
            </div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="sex1">性别</label>
                    <p-select id="sex1" [options]="['男', '女', '未知']"
                              [(ngModel)]="profile.basic.sex"></p-select>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="age1">年龄</label>
                    <input pInputText id="age1" type="number" min="0" step="1" [(ngModel)]="profile.basic.age" />
                </div>
            </div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="location1">所处地址</label>
                    <input pInputText id="location1" type="text" [(ngModel)]="profile.basic.location" class="w-1/2" />
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" [disabled]="!loaded || saving" (onClick)="saveUserInfo('basic')" />
                <p-button label="取消" severity="warn" [disabled]="!loaded || saving" (onClick)="cancel('basic')" />
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-col gap-4 w-full">
                <div class="font-semibold text-xl">头像（图床）</div>
                <input pInputText id="avatar1" type="text" [(ngModel)]="profile.picture.avatar" class="w-1/2" />
                <div class="text-base"><a href="https://picui.cn" target="_blank" >PICUI图床</a>、<a href="https://www.boltp.com/" target="_blank">闪电图床</a></div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" [disabled]="!loaded || saving" (onClick)="saveUserInfo('picture')" />
                <p-button label="取消" severity="warn" [disabled]="!loaded || saving" (onClick)="cancel('picture')" />
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">联系方式</div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="email1">邮箱</label>
                    <input pInputText id="email1" class="displayTextarea" type="text" [(ngModel)]=email disabled />
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayEmail1">是否公开邮箱</label>
                    <p-select id="displayEmail1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="profile.contact.displayEmail"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="phone1">手机号</label>
                    <input pInputText id="phone1" type="text" [(ngModel)]="profile.contact.phone" />
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayPhone1">是否公开手机号</label>
                    <p-select id="displayPhone1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="profile.contact.displayPhone"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="WeChat1">微信号</label>
                    <input pInputText id="WeChat1" type="text" [(ngModel)]="profile.contact.wechat" />
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayWeChat1">是否公开微信号</label>
                    <p-select id="displayWeChat1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="profile.contact.displayWechat"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="QQ1">QQ</label>
                    <input pInputText id="QQ1" type="text" [(ngModel)]="profile.contact.QQ" />
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayQQ1">是否公开QQ</label>
                    <p-select id="displayQQ1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="profile.contact.displayQQ"></p-select>
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" [disabled]="!loaded || saving" (onClick)="saveUserInfo('contact')" />
                <p-button label="取消" severity="warn" [disabled]="!loaded || saving" (onClick)="cancel('contact')" />
            </div>
        </div>


        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">用户安全</div>
            <div class="flex gap-4 w-full">
                <p-button label="修改用户名" severity="primary" (onClick)="initChangeUsernameWindow()" />
                <p-button label="修改邮箱" severity="info" (onClick)="initChangeEmailWindow()" />
                <p-button label="修改密码" severity="warn" (onClick)="initChangePasswordWindow()" />
            </div>
        </div>

        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">危险区域</div>
            <p-button label="删除账号" severity="danger" (onClick)="deleteUser()" />
        </div>
    `,
    providers: [MessageService]
})
export class UserInfo implements OnInit {
    username = '';
    email = '';
    profile = {
        basic: { name: '', sex: '未知', age: null as number | null, location: '' },
        picture: { avatar: '' },
        contact: {
            phone: '', wechat: '', QQ: '',
            displayEmail: '否', displayPhone: '否', displayWechat: '否', displayQQ: '否'
        }
    };
    private saved = structuredClone(this.profile);
    loaded = false;
    saving = false;
    deleteUserWindowDisplay = false;
    message = '';
    password = '';
    passwordAgain = '';
    ChangeEmailWindowDisplay = false;
    ChangeUsernameWindowDisplay = false;
    oldPassword = '';
    newPassword = '';
    newPasswordAgain = '';
    ChangePasswordWindowDisplay = false;
    newUsername = '';
    verifyCode = '';
    newEmail = '';

    constructor(private service: MessageService, private titleService: Title) {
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
        this.titleService.setTitle('个人信息设置 - Storyline');
        void this.getUserInfo();
    }

    async getUserInfo() {
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
                headers: { Cookies: document.cookie }
            });
            const data = await response.json();
            if (data.status !== 'success') {
                this.showErrorViaToast('读取失败', data.message);
                return;
            }
            this.username = data.username;
            this.email = data.email;
            this.profile = {
                basic: { name: data.name, age: data.age, sex: data.sex, location: data.location },
                picture: { avatar: data.avatar },
                contact: {
                    phone: data.phone, wechat: data.wechat, QQ: data.QQ,
                    displayEmail: data.displayEmail, displayPhone: data.displayPhone,
                    displayWechat: data.displayWechat, displayQQ: data.displayQQ
                }
            };
            this.saved = structuredClone(this.profile);
            this.loaded = true;
        } catch {
            this.showErrorViaToast('读取失败', '网络错误');
        }
    }

    cancel(section: ProfileSection) {
        Object.assign(this.profile[section], this.saved[section]);
    }

    async saveUserInfo(section: ProfileSection) {
        if (!this.loaded || this.saving) return;
        const changes = { ...this.profile[section] };
        this.saving = true;
        try {
            const response = await fetch(ApiService.getApiUrl() + '/api/user/saveUserInfo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Cookies: document.cookie },
                body: JSON.stringify(changes)
            });
            const data = await response.json();
            if (data.status === 'success') {
                Object.assign(this.saved[section], changes);
                this.showSuccessViaToast('保存成功', '用户信息已保存');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        } catch {
            this.showErrorViaToast('保存失败', '网络错误');
        } finally {
            this.saving = false;
        }
    }

    deleteUser() {
        this.password = this.passwordAgain = '';
        this.deleteUserWindowDisplay = true;
        this.message = '确定要删除账号吗？';
    }

    async runDeleteUser(): Promise<void> {
        if (!this.password || this.password !== this.passwordAgain) {
            this.showWarnViaToast('删除失败', '请填写密码，并确认两次输入一致');
            return;
        }
        return fetch(ApiService.getApiUrl() + '/api/user/remove', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                password: md5(this.password)
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '账号已删除');
                document.cookie = 'token=; Max-Age=0; Path=/';
                document.cookie = 'username=; Max-Age=0; Path=/';
                window.location.replace('/login');
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', '网络错误');
        });
    }

    initChangeEmailWindow() {
        this.newEmail = this.verifyCode = '';
        this.ChangeEmailWindowDisplay = true;
        this.message = '请输入新邮箱';
    }

    initChangeUsernameWindow() {
        this.newUsername = '';
        this.ChangeUsernameWindowDisplay = true;
        this.message = '请输入新用户名';
    }

    initChangePasswordWindow() {
        this.oldPassword = this.newPassword = this.newPasswordAgain = '';
        this.ChangePasswordWindowDisplay = true;
        this.message = '请输入旧密码和新密码';
    }

    runChangeEmail() {
        const email = this.newEmail.trim();
        return fetch(ApiService.getApiUrl() + '/api/user/updateEmail', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                email,
                code: this.verifyCode.trim()
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.email = email;
                this.showSuccessViaToast('修改成功', '邮箱已修改');
                this.ChangeEmailWindowDisplay = false;
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '网络错误');
        });
    }

    runChangeUsername() {
        const newUsername = this.newUsername;
        return fetch(ApiService.getApiUrl() + '/api/user/changeUsername', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                newUsername
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('修改成功', '用户名已修改');
                this.ChangeUsernameWindowDisplay = false;
                this.username = newUsername;
            } else {
                this.showErrorViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '网络错误');
        });
    }

    async runChangePassword(): Promise<void> {
        if (!this.oldPassword || this.newPassword !== this.newPasswordAgain) {
            this.showWarnViaToast('修改失败', '请填写旧密码，并确认两次输入的新密码一致');
            return;
        }
        if (!/^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{6,}$/.test(this.newPassword)) {
            this.showWarnViaToast('密码格式错误', '密码必须包含字母和数字，且长度不得小于6位');
            return;
        }
        return fetch(ApiService.getApiUrl() + '/api/user/changePassword', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                oldPassword: md5(this.oldPassword),
                newPassword: md5(this.newPassword),
                newPasswordAgain: md5(this.newPasswordAgain)
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('修改成功', '密码已修改');
                this.ChangePasswordWindowDisplay = false;
                this.oldPassword = this.newPassword = this.newPasswordAgain = '';
            } else {
                this.showWarnViaToast('修改失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('修改失败', '网络错误');
        });
    }

    sendVerifyCode() {
        fetch(ApiService.getApiUrl() + '/api/user/sendVerifyCode', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                email: this.newEmail.trim()
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('发送成功', '验证码已发送');
            } else {
                this.showErrorViaToast('发送失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('发送失败', '网络错误');
        });
    }
}
