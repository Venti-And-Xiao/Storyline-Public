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
            <p>启用实时协作后，编辑器会显示在线人数。彩色光标标出其他作者的位置，撤销只影响你自己的编辑。</p>
            <p>停止输入约 1.5 秒后，编辑器会自动保存。也可以点击对勾，或按 Ctrl+S（Mac 上按 ⌘S）立即保存。</p>
            <p>协作连接中断时可以继续写作，重连后会合并双方的修改。如果保存失败，请保持页面打开，恢复网络后点击“重试保存”。</p>
            <p>点击信息图标可修改标题、简介和封面。点击眼睛图标会先保存修改，再打开只读预览。点击垃圾桶可删除剧本。</p>
        </div>
    `
})
export class HelpEditScriptPage {
}
