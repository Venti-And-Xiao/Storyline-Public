import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { RouterLink } from '@angular/router';
import { Select } from 'primeng/select';
import { InputText } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { md5 } from 'js-md5';
import { FileUpload } from 'primeng/fileupload';
import { NgForOf, NgIf } from '@angular/common';
import { HttpHeaders } from '@angular/common/http';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        Button,
        InputText,
        FormsModule,
        RouterLink,
        DialogModule,
        ButtonModule,
        Select,
        ToastModule,
        FileUpload,
        NgForOf,
        NgIf
    ],
    template: `
        <p-dialog header="删除账号" [(visible)]="deleteUserWindowDisplay" modal="modal" [responsive]="true"
                  [style]="{width: '30vw', height: '40vh'}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
                <div id="inputPasswordPlace" class="flex flex-col gap-2">
                    <label for="password">密码</label>
                    <input pInputText type="password" [(ngModel)]="password" autocomplete="off" />
                    <label for="password">确认密码</label>
                    <input pInputText type="password" autocomplete="off" />
                </div>
                <div class="flex gap-4">
                    <p-button label="确定" icon="pi pi-check" (onClick)="runDeleteUser()" class="p-button-text" />
                    <p-button label="取消" icon="pi pi-times" (onClick)="deleteUserWindowDisplay = false"
                              class="p-button-text" />
                </div>
            </div>
        </p-dialog>
        <p-toast />

        <div class="card flex gap-4">
            <div>
                <img [src]="avatar" alt="avatar" class="rounded-full w-24 h-24" />
            </div>
            <div class="flex flex-col gap-4">
                <div class="text-xl"></div>
                <div class="text-xl">{{ name }}</div>
                <div class="text-lg">{{ email }}</div>
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">个人基本信息</div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="username1">用户名</label>
                    <input pInputText id="username1" type="text" [(ngModel)]=username/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="name1">艺名</label>
                    <input pInputText id="name1" type="text" [(ngModel)]=name/>
                </div>
            </div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="sex1">性别</label>
                    <p-select id="sex1" [options]="[{label: '男', value: '男'}, {label: '女', value: '女'}]"
                              [(ngModel)]="sex"></p-select>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="age1">年龄</label>
                    <input pInputText id="age1" type="text" [(ngModel)]=age/>
                </div>
            </div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="age1">所处地址</label>
                    <input pInputText id="age1" type="text" [(ngModel)]=location class="w-1/2" />
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" (onClick)="saveUserInfo()" />
                <p-button label="取消" severity="warn" />
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="flex flex-col gap-4 w-full">
                <label for="avatar1">头像（图床）</label>
                <input pInputText id="avatar1" type="text" [(ngModel)]=avatar class="w-1/2" />
                <!--                <label for="avatar1">头像（上传）</label>-->
                <!--                <p-fileupload name="avatar[]" (onUpload)="onUpload($event)" [multiple]="true" accept="image/*"-->
                <!--                              method="post" (onBeforeUpload)="onBeforeSend($event)" [headers]="httpHeaders"-->
                <!--                              [withCredentials]="true"-->
                <!--                              maxFileSize="1000000" mode="advanced" url="http://127.0.0.1:5000/api/user/uploadAvatar">-->
                <!--                    <ng-template #empty>-->
                <!--                        <div>Drag and drop files to here to upload.</div>-->
                <!--                    </ng-template>-->
                <!--                    <ng-template #content>-->
                <!--                        <ul *ngIf="uploadedFiles.length">-->
                <!--                            <li *ngFor="let file of uploadedFiles">{{ file.name }} - {{ file.size }} bytes</li>-->
                <!--                        </ul>-->
                <!--                    </ng-template>-->
                <!--                </p-fileupload>-->
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" (onClick)="saveUserInfo()" />
                <p-button label="取消" severity="warn" />
            </div>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">联系方式</div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="email1">邮箱</label>
                    <input pInputText id="email1" type="text" [(ngModel)]=email/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayEmail1">是否公开邮箱</label>
                    <p-select id="displayEmail1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="displayEmail"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="phone1">手机号</label>
                    <input pInputText id="phone1" type="text" [(ngModel)]=phone/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="phone1">是否公开手机号</label>
                    <p-select id="displayPhone1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="displayPhone"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="WeChat1">微信号</label>
                    <input pInputText id="WeChat1" type="text" [(ngModel)]=WeChat/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayWeChat1">是否公开微信号</label>
                    <p-select id="displayWeChat1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="displayWeChat"></p-select>
                </div>
            </div>
            <div class="flex gap-4 w-1/2">
                <div class="flex flex-col gap-2 w-full">
                    <label for="QQ1">QQ</label>
                    <input pInputText id="QQ1" type="text" [(ngModel)]=QQ/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="displayQQ1">是否公开QQ</label>
                    <p-select id="displayQQ1" [options]="[{label: '是', value: '是'}, {label: '否', value: '否'}]"
                              [(ngModel)]="displayQQ"></p-select>
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success" (onClick)="saveUserInfo()" />
                <p-button label="取消" severity="warn" />
            </div>
        </div>


        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">用户安全</div>
            <div class="flex gap-4 w-full">
                <p-button label="修改密码" severity="success" />
                <p-button label="登出" severity="warn" (onClick)="logout()" />
            </div>
        </div>

        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">危险区域</div>
            <p-button label="删除账号" severity="danger" (onClick)="deleteUser()" />
        </div>
    `,
    providers: [MessageService]
})
export class UserInfo implements AfterViewInit, OnInit {
    username: string = '';
    name: string = '';
    email: string = '';
    phone: string = '';
    WeChat: string = '';
    QQ: string = '';
    sex: string = '';
    age: number = 18;
    avatar: string = '';
    deleteUserWindowDisplay: boolean = false;
    message: String = '';
    msgWindow: boolean = false;
    location: string = '';
    displayEmail = '否';
    displayPhone = '否';
    displayWeChat = '否';
    displayQQ = '否';
    password: string = '';
    uploadedFiles: any[] = [];
    httpHeaders: HttpHeaders = new HttpHeaders();

    constructor(private service: MessageService, private titleService: Title) {
    }

    onUpload(event: any) {
        for (const file of event.files) {
            this.uploadedFiles.push(file);
        }

        this.service.add({ severity: 'info', summary: 'Success', detail: 'File Uploaded' });
        this.httpHeaders.set('Cookies', document.cookie);
        this.httpHeaders.set('Content-Type', 'application/json');
    }

    onBeforeSend(event: any) {
        event.xhr.setRequestHeader('Cookies', document.cookie);
        event.xhr.setRequestHeader('Content-Type', 'application/json');
        this.httpHeaders.set('Cookies', document.cookie);
        this.httpHeaders.set('Content-Type', 'application/json');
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


    ngAfterViewInit(): void {
        fetch('http://127.0.0.1:5000/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.username = data.username;
            this.name = data.name;
            this.email = data.email;
            this.phone = data.phone;
            this.WeChat = data.wechat;
            this.QQ = data.QQ;
            this.sex = data.sex;
            this.age = data.age;
            this.avatar = data.avatar;
            this.location = data.location;
            this.displayEmail = data.displayEmail;
            this.displayPhone = data.displayPhone;
            this.displayWeChat = data.displayWechat;
            this.displayQQ = data.displayQQ;
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        this.titleService.setTitle('个人信息设置 - Storyline');
    }

    saveUserInfo() {
        fetch('http://127.0.0.1:5000/api/user/saveUserInfo', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                username: this.username,
                name: this.name,
                email: this.email,
                phone: this.phone,
                WeChat: this.WeChat,
                QQ: this.QQ,
                sex: this.sex,
                age: this.age,
                avatar: this.avatar,
                location: this.location,
                displayEmail: this.displayEmail,
                displayPhone: this.displayPhone,
                displayWeChat: this.displayWeChat,
                displayQQ: this.displayQQ
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('保存成功', '用户信息已保存');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', '网络错误');
        });
    }

    logout() {
        fetch('http://127.0.0.1:5000/api/user/logout', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/login';
            } else {
                document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                document.cookie = 'username=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
                window.location.href = '/login';
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    deleteUser() {
        this.deleteUserWindowDisplay = true;
        this.message = '确定要删除账号吗？';
    }

    runDeleteUser() {
        fetch('http://127.0.0.1:5000/api/user/remove', {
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
                this.logout();
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', '网络错误');
        });
    }
}
