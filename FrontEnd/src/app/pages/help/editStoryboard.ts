import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-storyboard',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑分镜表</div>
            <p>在分镜表编辑界面，你可以通过直接输入相关的内容来编辑分镜表。</p>
            <img src="/assets/help/storyboard-editor.jpeg" alt="分镜表中的镜头列表"
                 width="1564" height="546" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>拖动行首的手柄可以在当前页内排序。用上下箭头可逐行移动，也可从行末的菜单选择「移动」指定前一个镜头。排序不会改变镜号。</p>
            <p>搜索时会暂停拖拽和上下移动。清空搜索框即可恢复排序。移动成功后，系统会保存顺序并高亮移动的行。</p>
            <p>用工具栏的加号添加镜头，信息按钮编辑分镜表的标题、简介和封面，眼睛按钮预览分镜表，垃圾桶按钮删除整个分镜表。</p>
            <img src="/assets/help/storyboard-row.jpeg" alt="分镜行的编辑与确认操作"
                 width="2435" height="1302" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在每个分镜结点上，你可以点击“编辑”按钮（就是那个“铅笔”样式的按钮），来编辑当前的分镜结点;
            </p>
            <p>
                你可以点击“更多操作”按钮（就是那个“向下三角形”样式的按钮），来查看更多的操作，比如删除当前的分镜结点、移动当前的分镜结点等。
            </p>
        </div>
    `
})
export class HelpEditStoryboardPage {
}
