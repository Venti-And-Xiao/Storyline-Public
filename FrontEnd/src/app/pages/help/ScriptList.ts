import { Component } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
    selector: 'app-help-scrip-list',
    standalone: true,
    imports: [
        Button
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">剧本列表</div>
            <p>这里，你可以看到所有的剧本。</p>
            <img src="/assets/help/scripts.jpeg" alt="剧本列表中的编辑、查看和删除操作"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <p>你可以通过点击相关的按钮来进行相关的操作。</p>
            <ul class="flex flex-col space-y-2">
                <li>
                    编辑剧本：
                    <p-button icon="pi pi-pencil" styleClass="h-full"
                              severity="primary"></p-button>
                </li>
                <li>
                    浏览剧本：
                    <p-button icon="pi pi-eye" styleClass="h-full"
                              severity="info"></p-button>
                </li>
                <li>
                    删除剧本：
                    <p-button icon="pi pi-trash" styleClass="h-full"
                              severity="warn"></p-button>
                </li>
            </ul>
            <div style="height: 10px"></div>
            <p>
                当然，你也可以选择全部、个人、团队和输入关键字来筛选剧本。
            </p>
            <p>
                在此基础上，还有剧本的回收站，你可以在这里找到你删除的剧本。
            </p>
            <img src="/assets/help/script-trash.jpeg" alt="剧本回收站中的查看和恢复操作"
                 width="1938" height="1113" loading="lazy" decoding="async"
                 class="my-4 block h-auto max-w-full rounded-lg border border-surface" />
            <ul class="flex flex-col space-y-2">
                <li>
                    查看剧本：
                    <p-button icon="pi pi-eye" styleClass="h-full"
                              severity="info"></p-button>
                </li>
                <li>
                    恢复剧本（只要你有权限）：
                    <p-button icon="pi pi-refresh" styleClass="h-full"
                              severity="warn"></p-button>
                </li>
            </ul>
            <div style="height: 10px"></div>
            <p>在这里，你同样可以选择全部、个人、团队和输入关键字来筛选剧本。</p>
        </div>
    `
})
export class HelpScripListPage {
}
