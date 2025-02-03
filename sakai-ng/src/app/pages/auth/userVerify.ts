import { Component, OnInit } from '@angular/core';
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
                  [style]="{width: '30vw', height: '15vh'}">
            <div class="flex flex-col gap-4">
                <span>{{ message }}</span>
            </div>
        </p-dialog>

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">申请表状态</div>
            <div [innerText]="status"></div>
        </div>

        <div class="card flex gap-4 flex-col">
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

        <div class="card flex gap-4 flex-col">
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

        <div class="card flex gap-4 flex-col">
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

        <div class="card flex gap-4 flex-col">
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

        <div class="card flex gap-4 flex-col">
            <div class="font-semibold text-xl">相关操作</div>
            <div class="flex gap-4">
                <div class="flex gap-4">
                    <p-button label="保存全部" icon="pi pi-save" (click)="saveApplication()" severity="info"></p-button>
                </div>
                <div class="flex gap-4">
                    <p-button label="提交" icon="pi pi-check" (click)="uploadApplication()"
                              severity="success"></p-button>
                </div>
                <div class="flex gap-4">
                    <p-button label="清空" icon="pi pi-eraser" (onClick)="clearApplication()"
                              severity="danger"></p-button>
                </div>
            </div>
        </div>
    `
})
export class UserVerify implements OnInit {
    message: String = '';
    msgWindow: boolean = false;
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

    saveApplication() {

    }

    uploadApplication() {

    }

    clearApplication() {

    }

    clearWorkExperiencen() {

    }

    clearRepresentativeWork() {

    }

    clearEducationBackground() {

    }

    ngOnInit(): void {

    }

    clearPersonInfo() {

    }
}
