import { Component } from '@angular/core';

@Component({
    selector: 'app-help-delete-storyline',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">删除故事线</div>
            <p>你可以在个人的故事线列表、故事线浏览页面、故事线编辑页面或剧组页面删除故事线。</p>
            <p>在个人的故事线列表中，你可以点击“删除”按钮来删除故事线。此时的删除是不会提示的。</p>
            <p>在故事线浏览页面，你可以点击“删除”按钮来删除故事线。</p>
            <p>在故事线编辑页面，你可以点击“删除故事线”按钮来删除故事线。</p>
            <p>在剧组页面，你可以点击“删除”按钮来删除故事线，这里的删除也是不会提示的。</p>
</div>
    `
})
export class HelpDeleteStorylinePage {
}
