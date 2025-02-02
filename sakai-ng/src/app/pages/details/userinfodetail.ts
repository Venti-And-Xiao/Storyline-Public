import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { marked } from 'marked';
// @ts-ignore
import { Base64 } from '../../../base64';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-user-info-detail',
    standalone: true,
    template: `
        <div class="card">
            <div [innerHTML]="introduce" style="font-family: Consolas, 'Microsoft YaHei UI';"></div>
        </div>
    `
})


export class UserInfoDetail implements OnInit {
    userId: string | null = null;

    avatar: string = 'https://tvax3.sinaimg.cn/large/008pCFvqgy1hxx54hnfiwj31jl1jldqf.jpg';
    name: string = '张三';
    role: string = '导演';
    QQ: string = '123456789';
    email: string = 'user@example.com';
    phone: string = '123456789';
    wechat: string = 'wechat123';
    username: string | undefined;
    sex: string = '未知';
    isFollowed: boolean = false;

    yourId: string | null = null;


    introduce: string | Promise<string> = '';

    constructor(private route: ActivatedRoute) {
    }

    ngOnInit(): void {
        this.route.queryParams.subscribe(params => {
            this.userId = params['userId'];
        });
        fetch('http://127.0.0.1:5000/api/user/getUserInfo', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.yourId = data.uid.toString();
        }).catch(error => {
            console.error('Error:', error);
        });
        fetch('http://127.0.0.1:5000/api/user/getFollowing?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.result === true || data.result === false) {
                this.isFollowed = data.result;
            } else {
                window.location.href = '/login';
            }
        });
        fetch('http://127.0.0.1:5000/api/user/getUserInfo?uid=' + this.userId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.avatar = data.avatar;
            this.name = data.name;
            this.role = '导演';
            this.QQ = data.QQ;
            this.email = data.email;
            this.phone = data.phone;
            this.wechat = data.wechat;
            this.sex = data.sex;
            this.username = data.username;
            if (data.introduce) {
                this.introduce = parseMarkdown(Base64.decodeBase64(data.introduce));
            } else if (data.username === 'unknown' && data.name === 'unknown') {
                this.introduce = '<span class="text-lg">没有找到该用户</span>';
            } else {
                this.introduce = '<span class="text-lg">' + this.name + '没有填写个人介绍</span>';
            }
        }).catch(error => {
            console.error('Error:', error);
        });
    }
}
