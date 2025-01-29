import { AfterViewInit, Component } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
// @ts-ignore
import { Base64 } from '../../../base64';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        Button,
        InputText,
        Select,
        FormsModule,
        RouterLink,
        DialogModule,
        ButtonModule,
        InputTextarea
    ],
    template: `
        <p-dialog header="消息" [(visible)]="msgWindow" modal="modal" [responsive]="true"
                  [style]="{width: '30vw', height: '40vh'}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
            </div>
        </p-dialog>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">个人介绍</div>
            <div class="flex">
                <div class="flex flex-col gap-4 items-center">
                    <textarea pInputTextarea type="text" [(ngModel)]="introduce" placeholder="个人介绍"
                              style="height: 35rem; width: 35rem;"
                              (ngModelChange)="transformIntroduce()"></textarea>
                </div>
                <div class="flex flex-col gap-4 items-center">
                    <div pInputTextarea
                         style="height: 35rem; overflow-y: auto; width: 35rem; border: 1px solid #e2e8f0; border-radius: 0.5rem;"
                         [innerHTML]="ViewIntroduce"></div>
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
            </div>
        </div>
    `
})
export class UserInfoUserIndex implements AfterViewInit {
    username: string = '';
    name: string = '';
    email: string = '';
    phone: string = '';
    WeChat: string = '';
    QQ: string = '';
    sex: string = '';
    age: number = 18;
    avatar: string = '';
    message: String = '';
    msgWindow: boolean = false;
    introduce: string = '';
    ViewIntroduce: any;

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
            if (data.introduce) {
                this.introduce = Base64.decodeBase64(data.introduce);
            } else {
                this.introduce = '';
            }
            this.transformIntroduce();
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    transformIntroduce() {
        this.ViewIntroduce = parseMarkdown(this.introduce);
    }

    saveIntroduce() {
        let base64Introduce = Base64.encodeBase64(this.introduce);
        fetch('http://127.0.0.1:5000/api/user/saveIntroduce', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                introduce: base64Introduce
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.message = '保存成功';
                this.msgWindow = true;
            } else {
                this.message = '保存失败';
                this.msgWindow = true;
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }
}
