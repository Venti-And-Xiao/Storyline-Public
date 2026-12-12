import { Component } from '@angular/core';

@Component({
    selector: 'app-help-add-team',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">创建剧组</div>
            <p>在剧组列表内，你可以点击上面的“创建剧组”按钮，进入添加剧组页面。</p>
            <img src="/assets/help/team-create.jpeg" alt="填写剧组名称和描述"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在这个页面，你可以输入剧组的名称、简介信息，然后点击“确定”按钮，即可创建剧组。
            </p>
        </div>
    `
})
export class HelpAddTeamPage {
}
