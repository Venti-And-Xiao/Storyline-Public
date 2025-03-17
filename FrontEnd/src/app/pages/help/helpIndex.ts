import { Component } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';

@Component({
    selector: 'app-help-index',
    standalone: true,
    imports: [
        DrawerModule
    ],
    template: `
        <p-drawer [(visible)]="visibleFull" header="反馈中心" position="full">
            <a href="https://github.com/Venti-And-Xiao/Storyline-Public/issues" target="_blank" rel="noopener">反馈中心</a>
        </p-drawer>

        <div class="card">
            <div class="font-semibold text-xl mb-4">这里是本站的帮助文档</div>
            <p class="text-base">在这里你可以找到关于我们网站的一些常见问题</p>
            <div class="text-base">
                如果帮助文档中没有你想要的信息，请访问我们的 <a (click)="onFeedbackButtonClick($event)"
                                                               style="cursor: pointer; color: var(--primary-color)"
                                                               class="underline-animation font-semibold">反馈中心</a>
            </div>
        </div>
    `
})
export class HelpIndex {
    visibleFull: boolean = false;

    onFeedbackButtonClick(event: MouseEvent): void {
        event.preventDefault();
        this.visibleFull = true;
    }

}
