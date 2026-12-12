import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-storyboard',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑分镜表</div>
            <p>在分镜表编辑界面，你可以通过直接输入相关的内容来编辑分镜表。</p>
            <img src="/assets/help/storyboard-editor.jpeg" alt="分镜表中的镜头列表"
                 width="2429" height="1343" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在编辑过程中，每隔一段时间，系统会自动保存你的编辑内容。
            </p>
            <p>
                倘若要修改分镜表的标题、简介、封面等信息，可以点击“分镜表信息”按钮（长得像“i”的按钮），即可进行修改。
            </p>
            <p>
                添加按钮（长得像“+”的按钮）可以添加新的分镜。
            </p>
            <p>
                如果你想保存当前的编辑内容，可以点击“保存分镜表”按钮（就是就那个“√”）。好吧，其实那个按钮的作用并不是很大，因为系统会自动保存你的编辑内容。
            </p>
            <p>
                同时，你可以点击“预览”按钮（就是那个“眼睛”样式的按钮），来预览当前的分镜表。
            </p>
            <p>
                最后，就是“删除分镜表”按钮（就是长得像“垃圾桶”的按钮），可以删除当前的分镜表。
            </p>
            <p>
                接下来，就是对分镜结点的操作了。
            </p>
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
