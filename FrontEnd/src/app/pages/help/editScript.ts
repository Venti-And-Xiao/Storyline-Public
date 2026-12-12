import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-script',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑剧本</div>
            <p>在剧本编辑界面，你可以通过直接输入相关的内容来编辑剧本。</p>
            <img src="/assets/help/script-editor.jpeg" alt="剧本编辑器和正文输入区"
                 width="2437" height="1348" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在编辑过程中，每隔一段时间，系统会自动保存你的编辑内容。
            </p>
            <p>
                倘若要修改剧本的标题、简介、封面等信息，可以点击“剧本信息”按钮（就是那个“i”），即可进行修改。
            </p>
            <p>
                如果你想保存当前的编辑内容，可以点击“保存剧本”按钮（就是就那个“√”）。
            </p>
            <p>
                同时，你可以点击“预览”按钮（就是那个“眼睛”样式的按钮），来预览当前的剧本。
            </p>
            <p>
                最后，就是“删除剧本”按钮（就是长得像“垃圾桶”的按钮），可以删除当前的剧本。
            </p>
        </div>
    `
})
export class HelpEditScriptPage {
}
