import { Component, OnInit } from '@angular/core';
import { Button, ButtonModule } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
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

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        InputText,
        Select,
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
            <p-tag value="未提交" severity="info" *ngIf="status === '未提交' || !status || status === ''"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="审核中" severity="warn" *ngIf="status === '审核中' || status === '等待审核'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="已通过" severity="success" *ngIf="status === '通过'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
            <p-tag value="未通过" severity="danger" *ngIf="status === '不通过'"
                   [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '未提交' || !status || status === '' || status === '不通过'">
            <div class="font-semibold text-xl">基本的个人信息</div>
            <div class="flex gap-4">
                <!-- 真实姓名 -->
                <input pInputText type="text" [(ngModel)]="name" placeholder="真实姓名" class="w-full"
                       [required]="true">
                <!-- 艺名 -->
                <input pInputText type="text" [(ngModel)]="stageName" placeholder="艺名" class="w-full"
                       [required]="true">
                <!-- 年龄 -->
                <input pInputText type="text" [(ngModel)]="age" placeholder="真实年龄" class="w-full" [required]="true">
                <!-- 性别 -->
                <p-select [options]="userOptions" [(ngModel)]="selectedItem" placeholder="" class="w-full"
                          [required]="true"></p-select>
            </div>
            <div class="flex gap-4">
                <!-- 电话 -->
                <input pInputText type="text" [(ngModel)]="phone" placeholder="电话" class="w-full" [required]="true">
                <!-- 邮箱 -->
                <input pInputText type="text" [(ngModel)]="email" placeholder="邮箱" class="w-full">
                <!-- QQ -->
                <input pInputText type="text" [(ngModel)]="QQ" placeholder="QQ" class="w-full" [required]="true">
                <!-- 微信 -->
                <input pInputText type="text" [(ngModel)]="WeChat" placeholder="微信" class="w-full" [required]="true">
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="info"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearPersonInfo()"
                          severity="danger"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '等待审核'">
            <div class="font-semibold text-xl">基本的个人信息</div>
            <div class="flex gap-4">
                <!-- 真实姓名 -->
                <input pInputText type="text" [(ngModel)]="name" placeholder="真实姓名" class="w-full"
                       [required]="true">
                <!-- 艺名 -->
                <input pInputText type="text" [(ngModel)]="stageName" placeholder="艺名" class="w-full"
                       [required]="true">
                <!-- 年龄 -->
                <input pInputText type="text" [(ngModel)]="age" placeholder="真实年龄" class="w-full" [required]="true">
                <!-- 性别 -->
                <p-select [options]="userOptions" [(ngModel)]="selectedItem" placeholder="" class="w-full"
                          [required]="true"></p-select>
            </div>
            <div class="flex gap-4">
                <!-- 电话 -->
                <input pInputText type="text" [(ngModel)]="phone" placeholder="电话" class="w-full" [required]="true">
                <!-- 邮箱 -->
                <input pInputText type="text" [(ngModel)]="email" placeholder="邮箱" class="w-full">
                <!-- QQ -->
                <input pInputText type="text" [(ngModel)]="QQ" placeholder="QQ" class="w-full" [required]="true">
                <!-- 微信 -->
                <input pInputText type="text" [(ngModel)]="WeChat" placeholder="微信" class="w-full" [required]="true">
            </div>
        </div>

        <div class="card flex gap-4 flex-col" *ngIf="status === '通过'">
            <div class="font-semibold text-xl">基本的个人信息</div>
            <div class="flex gap-4">
                <!-- 真实姓名 -->
                <input pInputText type="text" [(ngModel)]="name" placeholder="真实姓名" class="w-full"
                       [required]="true" [disabled]="true">
                <!-- 艺名 -->
                <input pInputText type="text" [(ngModel)]="stageName" placeholder="艺名" class="w-full"
                       [required]="true" [disabled]="true">
                <!-- 年龄 -->
                <input pInputText type="text" [(ngModel)]="age" placeholder="真实年龄" class="w-full" [required]="true"
                       [disabled]="true">
                <!-- 性别 -->
                <p-select [options]="userOptions" [(ngModel)]="selectedItem" placeholder="" class="w-full"
                          [required]="true" [disabled]="true"></p-select>
            </div>
            <div class="flex gap-4">
                <!-- 电话 -->
                <input pInputText type="text" [(ngModel)]="phone" placeholder="电话" class="w-full" [required]="true"
                       [disabled]="true">
                <!-- 邮箱 -->
                <input pInputText type="text" [(ngModel)]="email" placeholder="邮箱" class="w-full" [disabled]="true">
                <!-- QQ -->
                <input pInputText type="text" [(ngModel)]="QQ" placeholder="QQ" class="w-full" [required]="true"
                       [disabled]="true">
                <!-- 微信 -->
                <input pInputText type="text" [(ngModel)]="WeChat" placeholder="微信" class="w-full" [required]="true"
                       [disabled]="true">
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="secondary"
                          disabled="true"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearPersonInfo()" severity="secondary"
                          disabled="true"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '未提交' || !status || status === '' || status === '不通过'">
            <div class="font-semibold text-xl">工作经历</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="WorkExperience" placeholder="工作经历"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="info"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearWorkExperiencen()"
                          severity="danger"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '等待审核'">
            <div class="font-semibold text-xl">工作经历</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="WorkExperience" placeholder="工作经历"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col" *ngIf="status === '通过'">
            <div class="font-semibold text-xl">工作经历</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="WorkExperience" placeholder="工作经历"
                          style="width: 100%; height: 20em;" disabled="true"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="secondary"
                          disabled="true"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearWorkExperiencen()"
                          severity="secondary" disabled="true"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '未提交' || !status || status === '' || status === '不通过'">
            <div class="font-semibold text-xl">教育背景</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="RepresentativeWork" placeholder="教育背景"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="info"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearRepresentativeWork()"
                          severity="danger"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '等待审核'">
            <div class="font-semibold text-xl">教育背景</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="RepresentativeWork" placeholder="教育背景"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col" *ngIf="status === '通过'">
            <div class="font-semibold text-xl">教育背景</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="RepresentativeWork" placeholder="教育背景"
                          style="width: 100%; height: 20em;" disabled="true"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="secondary"
                          disabled="true"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearRepresentativeWork()"
                          severity="secondary" disabled="true"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '未提交' || !status || status === '' || status === '不通过'">
            <div class="font-semibold text-xl">代表作</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="EducationBackground" placeholder="代表作"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="info"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearEducationBackground()"
                          severity="danger"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col"
             *ngIf="status === '等待审核'">
            <div class="font-semibold text-xl">代表作</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="EducationBackground" placeholder="代表作"
                          style="width: 100%; height: 20em;"></textarea>
            </div>
        </div>

        <div class="card flex gap-4 flex-col" *ngIf="status === '通过'">
            <div class="font-semibold text-xl">代表作</div>
            <span>请用<a href="https://daringfireball.net/projects/markdown/">markdown</a>语句来输入</span>
            <div class="flex" style="height: auto;">
                <textarea pInputTextarea type="text" [(ngModel)]="EducationBackground" placeholder="代表作"
                          style="width: 100%; height: 20em;" disabled="true"></textarea>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" icon="pi pi-save" (click)="saveApplication()" severity="secondary"
                          disabled="true"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearEducationBackground()"
                          severity="secondary" disabled="true"></p-button>
            </div>
        </div>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">相关操作</div>
            <div class="flex gap-4">
                <p-button label="保存全部" icon="pi pi-save" (click)="saveApplication()" severity="info"
                          *ngIf="status === '未提交' || !status || status === '' || status === '不通过'"></p-button>
                <p-button label="保存全部" icon="pi pi-save" (click)="saveApplication()" severity="secondary"
                          *ngIf="status === '通过'" disabled="true"></p-button>
                <p-button label="提交" icon="pi pi-check" (click)="uploadApplication()"
                          severity="success"
                          *ngIf="status === '未提交' || !status || status === '' || status === '不通过' || status == '等待审核'"></p-button>
                <p-button label="提交" icon="pi pi-check" (click)="uploadApplication()"
                          severity="secondary"
                          *ngIf="status === '通过'"
                          disabled="true"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearApplication()"
                          severity="danger"
                          *ngIf="status === '未提交' || !status || status === '' || status === '不通过' || status == '等待审核'"></p-button>
                <p-button label="清空" icon="pi pi-eraser" (onClick)="clearApplication()"
                          severity="secondary" *ngIf="status === '通过'" disabled="true"></p-button>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class UserVerify implements OnInit {
    WorkExperience: any;
    RepresentativeWork: any;
    EducationBackground: any;
    status: any;
    name: any;
    stageName: any;
    age: any;
    selectedItem = '男';
    userOptions = [{ label: '男', value: '男' }, { label: '女', value: '女' }];
    phone: any;
    email: any;
    QQ: any;
    WeChat: any;

    constructor(private service: MessageService) {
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

    saveApplication() {
        fetch('http://localhost:5000/api/judgingUser/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                'realName': this.name,
                'name': this.stageName,
                'age': this.age,
                'sex': this.selectedItem,
                'phone': this.phone,
                'email': this.email,
                'QQ': this.QQ,
                'WeChat': this.WeChat,
                'workExperience': this.WorkExperience,
                'representativeWork': this.RepresentativeWork,
                'educationBackground': this.EducationBackground
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('保存成功', data.message);
            } else {
                this.showWarnViaToast('保存失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', error);
        });
    }

    loadApplication() {
        fetch('http://localhost:5000/api/judgingUser/get', {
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
                this.status = data1.ApplicationStatus;
            } else {
                this.showErrorViaToast('获取信息失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取信息失败', error);
        });
    }

    uploadApplication() {
        fetch('http://localhost:5000/api/judgingUser/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                'realName': this.name,
                'name': this.stageName,
                'age': this.age,
                'sex': this.selectedItem,
                'phone': this.phone,
                'email': this.email,
                'QQ': this.QQ,
                'WeChat': this.WeChat,
                'workExperience': this.WorkExperience,
                'representativeWork': this.RepresentativeWork,
                'educationBackground': this.EducationBackground
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('提交成功', data.message);
            } else {
                this.showWarnViaToast('提交失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('提交失败', error);
        });
    }

    clearApplication() {
        this.clearPersonInfo();
        this.clearWorkExperiencen();
        this.clearRepresentativeWork();
        this.clearEducationBackground();
    }

    clearWorkExperiencen() {
        this.WorkExperience = '';
    }

    clearRepresentativeWork() {
        this.RepresentativeWork = '';
    }

    clearEducationBackground() {
        this.EducationBackground = '';
    }

    ngOnInit(): void {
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
}
