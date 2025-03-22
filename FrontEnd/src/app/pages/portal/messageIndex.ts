import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { LayoutService } from '../../layout/service/layout.service';
import { DataView } from 'primeng/dataview';
import { SelectButton } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-portal',
    standalone: true,
    imports: [CommonModule, DataView, SelectButton, FormsModule],
    template: `
        <div class="flex items-center justify-center w-full" *ngIf="isLogin">
            <div class="card flex w-11/12 h-full" style="margin: 0 auto;">
                <p-dataView [value]="messages" [layout]="'list'" [rows]="10" [paginator]="true"
                            [rowsPerPageOptions]="[5,10,20]" [class]="'w-full'">
                    <ng-template #header>
                        <div class="flex justify-end">
                            <p-select-button [(ngModel)]="MessageType" [options]="MessageTypeOtions"
                                             [allowEmpty]="false">
                                <ng-template #item let-option>
                                    <i class="pi "
                                       [ngClass]="{ 'pi-megaphone': option === 'system', 'pi-envelope': option === 'invitation' }"></i>
                                </ng-template>
                            </p-select-button>
                        </div>
                    </ng-template>
                    <ng-template #list let-messages>
                        <div class=" flex flex-col">
                            <div *ngFor="let message of messages; let i = index">

                            </div>
                        </div>
                    </ng-template>
                    <ng-template #emptymessage>
                        <div class="flex flex-col items-center justify-center w-full h-full">
                            <div style="height: 1rem"></div>
                            <span class="text-lg">没有消息</span>
                            <div style="height: 1rem"></div>
                        </div>
                    </ng-template>
                </p-dataView>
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
    `
})
export class MessageIndex implements AfterViewInit, OnInit {
    storyboardCountAll: any;
    storyboardCountUnfinished: any;
    scriptCountAll: any;
    scriptCountUnfinished: any;
    storylineCountAll: any;
    storylineCountUnfinished: any;
    isLogin: boolean = false;
    messages: any[];
    MessageType: any = 'system';
    MessageTypeOtions: any[] = ['system', 'invitation'];

    constructor(private titleService: Title, public layoutService: LayoutService) {
    }

    ngOnInit() {
        this.titleService.setTitle('Storyline | 新一代影视故事线设计系统');
        fetch(ApiService.getApiUrl() + '/api/user/countAllThings', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboardCountAll = data.storyboardCountAll;
            this.storyboardCountUnfinished = data.storyboardCountUnfinished;
            this.scriptCountAll = data.scriptCountAll;
            this.scriptCountUnfinished = data.scriptCountUnfinished;
            this.storylineCountAll = data.storylineCountAll;
            this.storylineCountUnfinished = data.storylineCountUnfinished;
        }).catch(error => {
            console.error('Error:', error);
        });
    }

    ngAfterViewInit(): void {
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
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        document.getElementById('not-login')!.style.height = '10rem';
        document.getElementById('not-login')!.style.height = document.getElementsByClassName('layout-main')[0]!.clientHeight - 30 + 'px';
    }
}
