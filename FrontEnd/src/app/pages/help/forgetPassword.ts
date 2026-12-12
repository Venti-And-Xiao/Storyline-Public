import { Component } from '@angular/core';

@Component({
    selector: 'app-help-forgetPassword',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">我的密码……拒绝了我</div>
            <p class="text-lg">
                当你在登录页面里面输入了错误的密码，系统会提示你密码错误。
                <br />
                这时候，你可以点击登录页面下方的“忘记密码”按钮，进入找回密码页面，即可重置密码。
            </p>
            <img src="/assets/help/login.jpeg" alt="登录页及忘记密码入口"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text-lg">
                然后，输入您的邮箱地址和图像验证码，点击“下一步”按钮。
            </p>
            <img src="/assets/help/recovery-email.jpeg" alt="输入注册邮箱和图形验证码"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text-lg">
                系统会向您的邮箱发送一封邮件，邮件中包含了一个恢复码。
            </p>
            <img src="/assets/help/recovery-code.jpeg" alt="输入邮件中的恢复码"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text-lg">
                输入恢复码，然后输入新密码，点击“下一步”按钮即可。
            </p>
            <img src="/assets/help/recovery-password.jpeg" alt="设置并确认新密码"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text-lg">
                输入新密码之后，系统会提示您密码重置成功。
            </p>
            <p class="text-lg">
                注册完成之后，您会直接登录到我们的网站。
            </p>
        </div>
    `
})
export class forgetPasswordPage {
}
