import { Component } from '@angular/core';

@Component({
    selector: 'app-help-login',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">登录本站</div>
            <p class="text-lg">在对应的地方输入相关的内容，然后就可以实现登录了</p>
            <img src="/assets/help/login.jpeg" alt="登录页及忘记密码入口"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p class="text-lg">
                当然，你有可能会遇到这样一种情况——在一些界面之间循环。<br />
                遇到这种情况，你可以<a href="/portal" class="underline">点击这里进入门户</a>。</p>
        </div>
    `
})
export class loginHelpPage {
}
