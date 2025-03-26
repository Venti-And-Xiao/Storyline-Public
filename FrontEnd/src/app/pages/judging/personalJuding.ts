import { Component, OnInit } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
// @ts-ignore
import { Base64 } from '../../../base64';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Tag } from 'primeng/tag';
import { NgIf } from '@angular/common';
import { ApiService } from '../../layout/service/api.service';
import { Login } from '../auth/login';
import { ActivatedRoute, Router } from '@angular/router';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        InputText,
        FormsModule,
        DialogModule,
        InputTextarea,
        ButtonModule,
        Button,
        ToastModule,
        Tag,
        NgIf
    ],
    template: `
        <p-toast />
        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">申请表状态</div>
            <p-tag value="未提交" severity="info" *ngIf="ApplicationStatus === '未提交' || !ApplicationStatus || ApplicationStatus === ''"
                    [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="审核中" severity="warn" *ngIf="ApplicationStatus === '审核中' || ApplicationStatus === '等待审核'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="已通过" severity="success" *ngIf="ApplicationStatus === '通过'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="未通过" severity="danger" *ngIf="ApplicationStatus === '不通过'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">基本的个人信息</div>
            <div class="flex gap-4">
                <!-- 真实姓名 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">真实姓名：{{ name }}</div>
                </div>
                <!-- 艺名 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">艺名：{{ stageName }}</div>
                </div>
                <!-- 年龄 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">真实年龄：{{ age }}</div>
                </div>
                <!-- 性别 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">性别：{{ selectedItem }}</div>
                </div>
            </div>
            <div class="flex gap-4">
                <!-- 电话 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">电话：{{ phone }}</div>
                </div>
                <!-- 邮箱 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">邮箱：{{ email }}</div>
                </div>
            </div>
            <div class="flex gap-4">
                <!-- QQ -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">QQ：{{ QQ }}</div>
                </div>
                <!-- 微信 -->
                <div class="container w-full">
                    <div class="text-lg font-medium mt-2">微信：{{ WeChat }}</div>
                </div>
            </div>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">工作经历</div>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="WorkExperience" placeholder="工作经历"
                          style="width: 100%; height: 20em;" readonly></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">教育背景</div>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="RepresentativeWork" placeholder="教育背景"
                          style="width: 100%; height: 20em;" readonly></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">代表作</div>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="EducationBackground" placeholder="代表作"
                          style="width: 100%; height: 20em;" readonly></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">相关操作</div>
            <div class="flex gap-4">
                <p-button label="通过" icon="pi pi-check" (click)="approveApplication()"
                          severity="success"></p-button>
                <p-button label="驳回" icon="pi pi-eraser" (click)="rejected = true"
                          severity="danger"></p-button>
            </div>
        </div>

        <p-dialog header="驳回原因" [(visible)]="rejected"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容（必填）</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="rejectedReason"
                              [style]="{ height: '5vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                </div>
                <div class="flex gap-3">
                    <p-button label="确定" icon="pi pi-check" text
                              severity="primary"
                              outlined (click)="rejectApplication()" />
                    <p-button label="取消" icon="pi pi-times" (click)="rejected = false" text
                              severity="secondary" />
                </div>
            </div>
        </p-dialog>
    `,
    providers: [MessageService]
})
export class PersonJudging implements OnInit {
    WorkExperience: any;
    RepresentativeWork: any;
    EducationBackground: any;
    ApplicationStatus: any;
    name: any;
    stageName: any;
    age: any;
    selectedItem = '男';
    userOptions = [{ label: '男', value: '男' }, { label: '女', value: '女' }];
    phone: any;
    email: any;
    QQ: any;
    WeChat: any;
    uid: any;
    rejectedReason: any;
    rejected: boolean = false;

    constructor(private service: MessageService,
        private route: ActivatedRoute) {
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

    loadApplication() {
        fetch('http://127.0.0.1:5000/api/judgingUser/get?uid=' + this.uid, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            let data1 = data.data;
            if (data.status === 'success') {
                this.name = data1.realName;
                this.stageName = data1.name;
                this.age = data1.age;
                this.selectedItem = data1.sex;
                this.phone = data1.phone;
                this.email = data1.email;
                this.QQ = data1.QQ;
                this.WeChat = data1.WeChat;
                this.WorkExperience = data1.workExperience;
                this.RepresentativeWork = data1.representativeWork;
                this.EducationBackground = data1.educationBackground;
                this.ApplicationStatus = data1.ApplicationStatus;
            } else {
                this.showErrorViaToast('获取信息失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取信息失败', error);
        });
    }

    ngOnInit(): void {
        this.uid = this.route.snapshot.queryParams['uid'];
        console.log(this.uid);
        this.loadApplication();
    }

    clearPersonInfo() {
        this.name = '';
        this.stageName = '';
        this.age = '';
        this.selectedItem = '';
        this.phone = '';
        this.email = '';
        this.QQ = '';
        this.WeChat = '';
    }

    approveApplication(){
        fetch('http://127.0.0.1:5000/api/judgingUser/Approve', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
              },
              credentials: 'include',
              body: JSON.stringify({
                ApplicationId: this.uid,
                RejectedReason: this.rejectedReason
              })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('操作成功', data.message);
                this.loadApplication();
            } else {
                this.showWarnViaToast('操作失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('操作失败', error);
        });
    }

    rejectApplication(){
        fetch('http://127.0.0.1:5000/api/judgingUser/Reject', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
              },
              credentials: 'include',
              body: JSON.stringify({
                ApplicationId: this.uid,
                RejectedReason: this.rejectedReason
              })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('操作成功', data.message);
                this.rejected=false
                this.loadApplication();
            } else {
                this.showWarnViaToast('操作失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('操作失败', error);
        });
    }

}
