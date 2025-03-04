import { Component } from '@angular/core';

@Component({
    selector: 'app-help-index',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">剧组人才招募</div>
            <p>
                在剧组的“人才招募”页面，你可以看到剧组内所有的人才需求。此时，你可以通过联系方式联系到剧组相关的工作人员。</p>
            <p>
                对于剧组的工作人员来说，他们可以在这里发布招募信息，让更多的人知道剧组的人才需求。
            </p>
            <p>
                在这里，你可以看到一个“添加人才需求”按钮，点击这个按钮，你就可以添加人才需求，然后输入相关的信息，点击“保存”按钮，即可发布人才需求。
            </p>
            <p>
                在剧组的人才需求管理界面上，你可以看到有两个按钮，分别是“编辑”和“删除”按钮，你可以通过这两个按钮来编辑和删除人才需求。
            </p>
</div>
    `
})
export class HelpTalentsDemandPage {
}
