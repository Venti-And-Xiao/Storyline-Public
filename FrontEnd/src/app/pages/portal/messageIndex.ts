import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { LayoutService } from '../../layout/service/layout.service';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../layout/service/api.service';
import { MessageClass } from '../service/message.service';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { Dialog } from 'primeng/dialog';
import { ButtonDirective } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
    selector: 'app-portal',
    standalone: true,
    imports: [CommonModule, FormsModule, IconField, InputIcon, InputText, TableModule, Dialog, ButtonDirective, ToastModule],
    template: `
        <p-toast />
        <p-dialog header="消息详情" [(visible)]="displayMessage"
                  [style]="{width: '50vw', top: '-5vw', position: 'relative'}" [modal]="true">
            <div class="flex flex-col">
                <div class="flex">
                    <div><span>消息内容：</span></div>
                    <div [innerHTML]="messageContent"></div>
                </div>
                <p>消息类型：{{ messageType }}</p>
                <p>发送时间：{{ sendDataTime }}</p>
            </div>
        </p-dialog>

        <div class="flex items-center justify-center w-full" *ngIf="isLogin">
            <div class="card flex w-11/12 h-full" style="margin: 0 auto;">
                <p-table
                    #dt1
                    [value]="messages"
                    dataKey="id"
                    [rows]="10"
                    [loading]="false"
                    [rowHover]="true"
                    [showGridlines]="true"
                    [paginator]="true"
                    [globalFilterFields]="['position']"
                    responsiveLayout="scroll"
                    class="w-full"
                >
                    <ng-template #caption>
                        <div style="padding-top: 2px;"></div>
                        <div class="flex justify-between items-center flex-column sm:flex-row">
                            <div class="text-xl font-semibold">消息列表</div>
                            <div style="width: 0.5em"></div>
                            <button pButton type="button" label="刷新" icon="pi pi-refresh" class="p-button-text"
                                    severity="info"
                                    [outlined]="true" (click)="loadMessages(true)"></button>
                            <button pButton type="button" label="全部标为已读" icon="pi pi-check" class="p-button-text"
                                    severity="info" (click)="readAllMessages()"
                                    [outlined]="true"></button>
                            <button pButton type="button" label="清空" icon="pi pi-trash" class="p-button-text"
                                    severity="info"
                                    [outlined]="true" (click)="clearAll()"></button>
                            <p-iconfield iconPosition="left" class="ml-auto">
                                <p-inputicon>
                                    <i class="pi pi-search"></i>
                                </p-inputicon>
                                <input pInputText type="text" (input)="onGlobalFilter($event)"
                                       placeholder="请输入关键字" />
                            </p-iconfield>
                        </div>
                    </ng-template>
                    <ng-template #header>
                        <tr>
                            <th style="min-width: 6rem">
                                <div class="flex justify-between items-center">
                                    信息内容
                                </div>
                            </th>
                            <th style="min-width: 2rem">
                                <div class="flex justify-between items-center">
                                    类型
                                </div>
                            </th>
                            <th style="min-width: 3em">
                                <div class="flex justify-between items-center">
                                    发送时间
                                </div>
                            </th>
                            <th style="min-width: 2rem">
                                <div class="flex justify-between items-center">
                                    状态
                                </div>
                            </th>
                            <th style="min-width: 2rem">
                                <div class="flex justify-between items-center">
                                    操作
                                </div>
                            </th>
                        </tr>
                    </ng-template>
                    <ng-template #body let-message>
                        <tr>
                            <td>
                                <div [innerHTML]="message.messageContent"></div>
                            </td>
                            <td>
                                {{ message.messageType }}
                            </td>
                            <td>
                                {{ message.sendDataTime }}
                            </td>
                            <td>
                                {{ message.status }}
                            </td>
                            <td>
                                <div class="flex justify-between items-center">
                                    <div class="text-base underline-animation"
                                         style="cursor: pointer; color: var(--primary-color)"
                                         (click)="openMessage(message)">
                                        查看
                                    </div>
                                </div>
                            </td>
                        </tr>
                    </ng-template>
                    <ng-template #emptymessage>
                        <tr>
                            <td colspan="8">暂时没有收到消息</td>
                        </tr>
                    </ng-template>
                    <ng-template #loadingbody>
                        <tr>
                            <td colspan="8">Loading demand data. Please wait.</td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </div>
        <!-- 使下面的图像在整个页面中居中 -->
        <div class=" flex items-center justify-center w-full
                " *ngIf="!isLogin" id="not-login">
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
    `,
    providers: [MessageService]
})
export class MessageIndex implements AfterViewInit, OnInit {
    isLogin: boolean = false;
    messages: MessageClass[];
    MessageType: any = 'system';
    MessageTypeOtions: any[] = ['system', 'invitation'];
    displayMessage: boolean = false;
    messageContent: string;
    messageType: string;
    sendDataTime: string;

    constructor(private titleService: Title, public layoutService: LayoutService, private service: MessageService) {
    }

    ngOnInit() {
        this.titleService.setTitle('Storyline | 新一代影视故事线设计系统');
    }

    ngAfterViewInit(): void {
        this.layoutService.layoutConfig().menuMode = 'overlay';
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
        fetch(ApiService.getApiUrl() + '/api/message/list', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            console.log(data);
            if (data.status === 'success') {
                this.messages = data.messageList;
            } else {
                this.messages = [];
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        document.getElementById('not-login')!.style.height = '10rem';
        document.getElementById('not-login')!.style.height = document.getElementsByClassName('layout-main')[0]!.clientHeight - 30 + 'px';
    }

    onGlobalFilter($event: Event) {
        const value = ($event.target as HTMLInputElement).value;
        console.log(value);
    }

    openMessage(message: any) {
        this.messageContent = message.messageContent;
        this.messageType = message.messageType;
        this.sendDataTime = message.sendDataTime;
        this.displayMessage = true;
        fetch(ApiService.getApiUrl() + '/api/message/setRead', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                messageHash: message.messageHash
            })
        }).then(response => response.json()).then(data => {
            console.log(data);
            this.loadMessages();
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    loadMessages(isRefresh: boolean = false) {
        fetch(ApiService.getApiUrl() + '/api/message/list', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            console.log(data);
            if (data.status === 'success') {
                this.messages = data.messageList;
                if (isRefresh) {
                    this.showSuccessViaToast('刷新成功', '消息列表已刷新');
                }
            } else {
                this.messages = [];
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    clearAll() {
        fetch(ApiService.getApiUrl() + '/api/message/clear', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            console.log(data);
            if (data.status === 'success') {
                this.showSuccessViaToast('清空成功', data.message);
                this.loadMessages();
            } else {
                this.showErrorViaToast('清空失败', data.message);
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    readAllMessages() {
        fetch(ApiService.getApiUrl() + '/api/message/readAll', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            console.log(data);
            if (data.status === 'success') {
                this.showSuccessViaToast('全部已读', data.message);
                this.loadMessages();
            } else {
                this.showErrorViaToast('全部已读失败', data.message);
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    private showSuccessViaToast(title: string, message) {
        this.service.add({ severity: 'success', summary: title, detail: message });
    }

    private showErrorViaToast(title: string, message) {
        this.service.add({ severity: 'error', summary: title, detail: message });
    }
}
