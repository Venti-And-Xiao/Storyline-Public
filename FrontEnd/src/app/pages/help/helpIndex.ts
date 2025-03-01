import { Component } from '@angular/core';

@Component({
    selector: 'app-help-index',
    standalone: true,
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">这里是本站的帮助文档</div>
            <p>在这里你可以找到关于我们网站的一些常见问题</p>
        </div>
    `
})
export class HelpIndex {
}
