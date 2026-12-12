import { Component, OnInit } from '@angular/core';
import { Accordion, AccordionContent, AccordionHeader, AccordionPanel } from 'primeng/accordion';
import { Title } from '@angular/platform-browser';
import { notices } from './third-party-notices';

@Component({
    selector: 'app-copyright-page',
    standalone: true,
    imports: [
        Accordion,
        AccordionContent,
        AccordionHeader,
        AccordionPanel
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">特别声明</div>
            <p>Storyline，又名“基于flask的影视故事线设计系统”、“基于flask影视故事线设计系统”，由“基于flask的影视故事线设计系统”团队独立开发。
                <br />
                Storyline 产品的所有权和运营权归“基于flask的影视故事线设计系统”团队所有。
            </p>
            <p>
                Storyline 的原创代码采用
                <a href="licenses/GPL-3.0-only.txt" download>GPL-3.0-only（下载许可全文）</a>，可在
                <a href="https://github.com/Venti-And-Xiao/Storyline-Public" target="_blank" rel="noopener noreferrer">GitHub 查看源码</a>。
                第三方代码和资源仍遵循各自的许可。
            </p>
        </div>
        <div class="card">
            <div class="font-semibold text-xl mb-4">免责声明</div>
            <p>下面列出了 Storyline 产品部分可能包含的第三方软件的归属声明：</p>
            <p-accordion>
                @for (notice of notices; track notice.title) {
                    <p-accordion-panel [value]="notice.title">
                        <p-accordion-header class="text-base font-normal">{{ notice.title }}</p-accordion-header>
                        <p-accordion-content>
                            <p class="m-0 font-mono whitespace-pre-line break-words">{{ notice.text }}</p>
                        </p-accordion-content>
                    </p-accordion-panel>
                }
            </p-accordion>
        </div>
    `
})
export class CopyrightPage implements OnInit {
    readonly notices = notices;

    constructor(private titleService: Title) {
    }

    ngOnInit(): void {
        this.titleService.setTitle('版权页 - Storyline');
    }
}
