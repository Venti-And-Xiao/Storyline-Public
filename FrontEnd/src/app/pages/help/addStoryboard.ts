import { Component } from '@angular/core';

@Component({
    selector: 'app-help-add-storyboard',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">创建分镜表</div>
            <p>在分镜表列表内，你可以点击上面的“创建分镜表”按钮，进入创建分镜表页面。</p>
            <img src="/assets/help/storyboard-create.jpeg" alt="填写分镜表名称和描述"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在这个页面，你可以输入分镜表的标题、简介、封面等信息，然后点击“确定”按钮，即可创建分镜表。
            </p>
        </div>
    `
})
export class HelpAddStoryboardPage {
}
