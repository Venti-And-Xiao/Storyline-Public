import { Component } from '@angular/core';

@Component({
    selector: 'app-help-add-script',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">添加剧本</div>
            <p>在剧本列表内，你可以点击上面的“添加剧本”按钮，进入添加剧本页面。</p>
            <p>
                在这个页面，你可以输入剧本的标题、简介、封面等信息，然后点击“确定”按钮，即可添加剧本。
            </p>
        </div>
    `
})
export class HelpAddScriptPage {
}
