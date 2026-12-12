import { Component } from '@angular/core';

@Component({
    selector: 'app-help-add-storyline',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">创建故事线</div>
            <p>在故事线列表内，你可以点击上面的“创建故事线”按钮，进入创建故事线页面。</p>
            <img src="/assets/help/storyline-create.jpeg" alt="填写故事线名称和描述"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在这个页面，你可以输入故事线的标题、简介、封面等信息，然后点击“确定”按钮，即可创建故事线。
            </p>
        </div>
    `
})
export class HelpAddStorylinePage {
}
