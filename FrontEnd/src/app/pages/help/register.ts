import { Component } from '@angular/core';

@Component({
    selector: 'app-help-register',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">注册账号</div>
            <p class="text-lg">
                这是一个成为我们网站用户的第一步。在这里，您需要输入您的用户名、邮箱和密码。<br />
                请注意，您的用户名和密码是区分大小写的。
            </p>
            <img src="/assets/help/register.jpeg" alt="注册账号表单"
                 width="2222" height="1271" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text--lg" style="color: var(--primary-color)">
                值得注意的是，密码至少要有6个字符，且必须要有字母和数字。
            </p>
            <p class="text-lg">
                注册完成之后，您会直接登录到我们的网站。
            </p>
        </div>
    `
})
export class registerHelpPage {
}
