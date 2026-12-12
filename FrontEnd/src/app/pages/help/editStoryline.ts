import { Component } from '@angular/core';

@Component({
    selector: 'app-help-edit-storyline',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">编辑故事线</div>
            <p>在故事线编辑界面，你可以通过拖拽组件和连接组件的方式来编辑故事线。</p>
            <img src="/assets/help/storyline-editor.jpeg" alt="故事线画布中的节点与连线"
                 width="2222" height="1338" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>
                在编辑过程中，每隔一段时间，系统会自动保存你的编辑内容。
            </p>
            <p>
                倘若要修改故事线的标题、简介、封面等信息，可以点击“故事线信息”按钮，即可进行修改。
            </p>
            <p>
                如果你想保存当前的编辑内容，可以点击“保存故事线”按钮。
            </p>
            <p>
                至于“导出故事线”按钮，可以将当前的故事线导出为svg、png、jpeg等格式。
            </p>
            <p>
                同时，你可以点击“预览”按钮，来预览当前的故事线。
            </p>
            <p>
                最后，就是“删除故事线”按钮，可以删除当前的故事线。
            </p>
            <p>
                与之相关的快捷键，可以在“帮助”中查看。
            </p>
        </div>
    `
})
export class HelpEditStorylinePage {
}
