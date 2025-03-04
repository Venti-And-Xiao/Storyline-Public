import { Component } from '@angular/core';

@Component({
    selector: 'app-help-delete-script',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">删除剧本</div>
            <p>你可以在个人的剧本列表、剧本浏览页面、剧本编辑页面或剧组页面删除剧本。</p>
            <p>在个人的剧本列表中，你可以点击“删除”按钮来删除剧本。此时的删除是不会提示的。</p>
            <p>在剧本浏览页面，你可以点击“删除”按钮来删除剧本。</p>
            <p>在剧本编辑页面，你可以点击“删除剧本”按钮来删除剧本。</p>
            <p>在剧组页面，你可以点击“删除”按钮来删除剧本，这里的删除也是不会提示的。</p>
</div>
    `
})
export class HelpDeleteScriptPage {
}
