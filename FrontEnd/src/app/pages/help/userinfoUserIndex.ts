import { Component } from '@angular/core';

@Component({
    selector: 'app-help-userinfo-user-index',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">介绍一下你自己</div>
            <p>你可以填写你的个人介绍，让别人更好地了解你</p>
            <img src="/assets/help/profile-intro.jpeg" alt="个人介绍编辑与预览"
                 width="2222" height="1230" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                你可以看到一个文本框，你可以在这里填写你的个人介绍。
            </p>
            <p>
                在你编写的同时，你可以看到你所写的内容的预览。
            </p>
            <p style="color: var(--primary-color)">
                至于，什么是Markdown，你可以参考这个链接：<a href="https://markdown.com.cn/basic-syntax/"
                                                          target="_blank" class="underline-animation">Markdown 语法</a>。
            </p>
            <p>
                最后，点击“保存”按钮，你的个人介绍就会被保存下来。
            </p>
            <p>
                此时，你的个人介绍就会展示在你的个人主页上。
            </p>
            <img src="/assets/help/profile-preview.jpeg" alt="个人主页介绍和剧组列表"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
        </div>
    `
})
export class UserinfoUserIndexPage {
}
