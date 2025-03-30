import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
// @ts-ignore
import { Base64 } from '../../../base64';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        Button,
        FormsModule,
        DialogModule,
        ButtonModule,
        InputTextarea,
        ToastModule
    ],
    template: `
        <p-toast />

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">个人介绍</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex">
                <div class="auto-resize-div">
                    <textarea pInputTextarea type="text" [(ngModel)]="introduce" placeholder="个人介绍"
                              style="width: 100%; height: 100%;"
                              (ngModelChange)="transformIntroduce()"></textarea>
                </div>
                <div style="width: 1em"></div>
                <div class="auto-resize-div" [innerHTML]="ViewIntroduce"></div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-check" (click)="saveIntroduce()"></p-button>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class UserInfoUserIndex implements AfterViewInit, OnInit {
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

    constructor(private service: MessageService, private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('个人介绍设置 - Storyline');
    }

    ngAfterViewInit(): void {
        fetch(ApiService.getApiUrl() + '/api/user/getUserInfo', {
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

    transformIntroduce() {
        this.ViewIntroduce = parseMarkdown(this.introduce);
    }

    saveIntroduce() {
        let base64Introduce = Base64.encodeBase64(this.introduce);
        fetch(ApiService.getApiUrl() + '/api/user/saveIntroduce', {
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
                this.showSuccessViaToast('保存成功', '个人介绍已保存');
            } else {
                this.showErrorViaToast('保存失败', '个人介绍保存失败');
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', error);
        });
    }
}
