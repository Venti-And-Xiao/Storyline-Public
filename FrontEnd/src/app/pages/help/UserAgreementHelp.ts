import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
    selector: 'app-user-agreement',
    standalone: true,
    imports: [],
    template: `
        <div class="card flex flex-col gap-2">
            <div class="font-semibold text-2xl mb-4">用户协议</div>
            <p><i>基于Flask的影视项目全流程辅助系统小组</i>（以下简称“我们”）依据本协议为用户（以下简称“你”）提供<i>基于Flask的影视项目全流程辅助系统</i>服务。本协议对你和我们均具有法律约束力。
            </p>
            <h4>一、本服务的功能</h4>
            <p>
                你可以使用本服务用户概览、个人主页、个人面板、用户搜索、信息展示、灵感管理、故事线管理、剧本创作、分镜整理、剧组协作、人才招募、个人设置、登录注册及找回密码。</p>
            <h4>二、责任范围及限制</h4>
            <p>你使用本服务得到的结果仅供参考，实际情况以官方为准。</p>
            <h4>三、隐私保护</h4>
            <p>我们重视对你隐私的保护，你的个人隐私信息将根据《隐私政策》受到保护与规范，详情请参阅《隐私政策》。</p>
            <h4>四、其他条款</h4>
            <p>4.1 本协议所有条款的标题仅为阅读方便，本身并无实际涵义，不能作为本协议涵义解释的依据。</p>
            <p>4.2 本协议条款无论因何种原因部分无效或不可执行，其余条款仍有效，对双方具有约束力。</p>
            <p>4.3 本协议的解释、效力及纠纷的解决，适用中华人民共和国法律。</p>
        </div>
    `
})
export class UserAgreementHelp implements OnInit {
    constructor(private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('用户协议 - Storyline');
    }
}
