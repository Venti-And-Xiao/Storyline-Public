import { Component } from '@angular/core';

@Component({
    selector: 'app-help-personalInfoSettings',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">个人信息设置</div>
            <p>在个人信息设置页面，您可以修改您的个人信息，包括用户名、密码、邮箱等。</p>
            <img src="/assets/help/profile-basic.jpeg" alt="修改艺名、性别、年龄和所在地"
                 width="1483" height="425" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                你可以设置你的艺名、性别、年龄、所在地信息。
            </p>
            <img src="/assets/help/profile-avatar.jpeg" alt="填写头像图片地址"
                 width="1483" height="263" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                这部分，你可以设置你的头像。
            </p>
            <p style="color: var(--primary-color)">
                由于目前我们的网站还在开发阶段，所以头像的设置只能通过输入图床的链接来实现。
            </p>
            <p>
                你可以通过上传图片到图床，然后复制图片链接到这里来实现头像的设置。
            </p>
            <img src="/assets/help/profile-security.jpeg" alt="用户安全与账号删除入口"
                 width="1650" height="617" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                你可以看到手机号码、QQ、微信是可以设置的，并且可以选择是否公开。
            </p>
            <p>
                至于邮箱，是不可以修改的，因为邮箱的修改在后面的“用户安全”中存在，这里只是展示。
            </p>
            <img src="/assets/help/profile-contacts.jpeg" alt="联系方式和各项公开设置"
                 width="1483" height="513" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                接下来，就是用户安全和危险区域了。
            </p>
            <p>
                在用户安全里面，你可以修改你的邮箱、密码和用户名
            </p>
            <p>
                在危险区域里面，你可以<span style="color: var(--primary-color)">删除你的账户</span>。
            </p>
            <p style="color: var(--primary-color)">
                注意，删除账户是不可逆的。
            </p>
        </div>
    `
})
export class personalInfoSettingsPage {
}
