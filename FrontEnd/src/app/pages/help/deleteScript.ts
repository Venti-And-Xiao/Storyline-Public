import { Component } from '@angular/core';

@Component({
    selector: 'app-help-delete-script',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">删除剧本</div>
            <p>你可以在个人的剧本列表、剧本浏览页面、剧本编辑页面或剧组页面删除剧本。</p>
            <p>在个人的剧本列表中，你可以点击“删除”按钮来删除剧本。此时的删除是不会提示的。</p>
            <img src="/assets/help/script-remove.jpeg" alt="个人剧本列表右侧的删除按钮"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>在剧本浏览页面，你可以点击“删除”按钮来删除剧本。</p>
            <img src="/assets/help/script-remove-view.jpeg" alt="浏览剧本时的删除确认窗口"
                 width="2466" height="1451" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>在剧本编辑页面，你可以点击“删除剧本”按钮来删除剧本。</p>
            <img src="/assets/help/script-remove-edit.jpeg" alt="编辑剧本时的删除确认窗口"
                 width="2222" height="1232" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>在剧组页面，你可以点击“删除”按钮来删除剧本，这里的删除也是不会提示的。</p>
            <img src="/assets/help/team-scripts.jpeg" alt="剧组剧本列表右侧的删除按钮"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
        </div>
    `
})
export class HelpDeleteScriptPage {
}
