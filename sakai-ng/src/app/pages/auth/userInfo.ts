import {Component} from '@angular/core';
import {Button} from "primeng/button";
import {InputText} from "primeng/inputtext";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";

@Component({
    selector: 'app-userInfo',
    standalone: true,
    imports: [
        Button,
        InputText,
        Select,
        FormsModule
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">Empty Page</div>
            <p>Use this page to start from scratch and place your custom content.</p>
        </div>
        <div class="card flex flex-col gap-4">
            <div class="font-semibold text-xl">个人信息</div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="username1">用户名</label>
                    <input pInputText id="username1" type="text" disabled [(ngModel)]=username/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="name1">昵称</label>
                    <input pInputText id="name1" type="text" [(ngModel)]=name/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="email1">邮箱</label>
                    <input pInputText id="email1" type="text" [(ngModel)]=email/>
                </div>
            </div>
            <div class="flex gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="phone1">手机号</label>
                    <input pInputText id="phone1" type="text" [(ngModel)]=phone/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="WeChat1">微信号</label>
                    <input pInputText id="WeChat1" type="text" [(ngModel)]=WeChat/>
                </div>
                <div class="flex flex-col gap-2 w-full">
                    <label for="QQ1">QQ</label>
                    <input pInputText id="QQ1" type="text" [(ngModel)]=QQ/>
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
                    <label for="avatar1">头像</label>
                    <input pInputText id="avatar1" type="text" [(ngModel)]=avatar/>
                </div>
            </div>
            <div class="flex gap-4">
                <p-button label="保存" severity="success"/>
                <p-button label="取消" severity="warn"/>
            </div>
        </div>
    `
})
export class UserInfo {
    username: string = 'admin';
    name: string = '管理员';
    email: string = 'admin@localhost';
    phone: string = '12345678901';
    WeChat: string = 'admin';
    QQ: string = '123456789';
    sex: string = '男';
    age: number = 18;
    avatar: string = 'https://www.gravatar.com/avatar/?d=mp';

    constructor() {
        this.username = 'admin';
        this.name = '管理员';
        this.email = 'admin@localhost';
        this.phone = '12345678901';
        this.WeChat = 'admin';
        this.QQ = '123456789';
        this.age = 18;
        this.avatar = 'https://www.gravatar.com/avatar/?d=mp';
        this.sex = '男';
    }

}
