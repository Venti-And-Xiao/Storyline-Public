import { Component } from '@angular/core';
import { DrawerModule } from 'primeng/drawer';

@Component({
    selector: 'app-help-acknowledgements',
    standalone: true,
    imports: [
        DrawerModule
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">致谢</div>
            <p class="text-base">由于部分老师、同学在项目中给予了我们的帮助，我们在此向他们表示最诚挚的感谢！</p>
            <div class="text-base">
                <p class="font-semibold">以下排名不分先后：</p>
                <ul>
                    <li>老师：我们的指导老师</li>
                    <li>教授：对设计说明书的编写和项目的设计提出了宝贵建议</li>
                    <li>老师：作品的设计提出了宝贵建议</li>
                    <li>老师：对项目提出意见</li>
                    <li>同学：对项目Ai使用的模型提出意见</li>
                </ul>
                <p class="font-semibold">还有其他参与内测同学在此表示最真挚的感谢！</p>
            </div>
        </div>
    `
})
export class AcknowledgementsHelp {
}
