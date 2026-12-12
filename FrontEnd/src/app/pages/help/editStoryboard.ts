import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-storyboard',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑分镜表</div>
            <p>有编辑权限的成员可以一起编排镜头。实时协作时，「有人编辑」表示另一位成员已打开该镜头。确认保存后，其他人就能看到更新。</p>
            <img src="/assets/help/storyboard-editor.jpeg" alt="分镜表中的镜头列表"
                 width="1564" height="546" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>拖动行首的手柄可以在当前页内排序。用上下箭头可逐行移动，也可从行末的菜单选择「移动」指定前一个镜头。排序不会改变镜号。</p>
            <p>搜索时会暂停拖拽和上下移动。清空搜索框即可恢复排序。移动成功后，系统会保存顺序并高亮移动的行。</p>
            <p>用工具栏的加号添加镜头，信息按钮编辑分镜表的标题、简介和封面，眼睛按钮预览分镜表，垃圾桶按钮删除整个分镜表。</p>
            <img src="/assets/help/storyboard-row.jpeg" alt="分镜行的编辑与确认操作"
                 width="2435" height="1302" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>点击铅笔编辑镜头。点旁边的下拉箭头，可以移动或删除该镜头。</p>
            <h4>核对协作更新</h4>
            <p>一人改画面描述、另一人改音乐时，两处修改会自动合并。两人改到同一个字段时，请核对差异，选择「保留我的修改」或「载入最新内容」，然后确认保存。</p>
            <p>如果正在编辑的镜头被其他人删除，可以复制草稿，或将内容另存为新镜头。</p>
        </div>
    `
})
export class HelpEditStoryboardPage {
}
