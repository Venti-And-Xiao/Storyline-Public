import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-storyline',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑故事线</div>
            <p>点击上方的「开始」，或者把图形拖入画布。选中节点后点击「续接」，即可添加并连接下一段故事。</p>
            <img src="/assets/help/storyline-editor.jpeg" alt="《雾港来信》的故事线画布，关键点分出两条情节并在结尾汇合"
                 width="1096" height="648" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <h4>连接和调整节点</h4>
            <p>拖动节点边缘的圆点到另一个节点的圆点。触屏上可以先点「连线」，再依次点起点和终点。选中连线后点「走线」可调整折点。</p>
            <p>双击节点或连线，或选中后点「文字」来编辑内容。拖动空白处框选多个节点，按 Ctrl + Z 撤销误操作。</p>
            <h4>查看全图</h4>
            <p>切换到平移工具后拖动画布，按住 Ctrl 滚动鼠标滚轮可以缩放。点击右下角的「适应画布」可找回移到屏幕外的节点。</p>
            <p>点击右上角的「专注模式」扩大绘图区。「预览」会锁定图形，方便检查情节走向。其余快捷键见「操作帮助」。</p>
            <h4>多人编辑</h4>
            <p>有编辑权限的成员可同时打开同一张画布。实时协作时，紫色轮廓标出其他人选中的节点或连线。</p>
            <p>同一个节点可以由一人移动、另一人改名。若两人同时改了名称，请核对冲突提示并选择保留哪份内容。其他修改会自动合并。</p>
            <h4>保存和导出</h4>
            <p>短暂停止操作后，画布会自动保存。也可按 Ctrl + S 立即保存。若右下角提示保存失败，点击提示重试，确认显示「已保存」后再离开。</p>
            <p>点击顶部标题修改故事线信息，点击「导出」下载 SVG、PNG 或 JPEG 图片。左侧菜单中的「删除故事线」会将整个故事线移入回收站。</p>
        </div>
    `
})
export class HelpEditStorylinePage {}
