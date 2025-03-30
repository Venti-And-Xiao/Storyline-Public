import { Component } from '@angular/core';
import { ApiService } from '../service/api.service';

@Component({
    standalone: true,
    selector: 'app-footer',
    template: `
        <div class="layout-footer">
            Storyline 产品的所有权和运营权归“基于flask的影视故事线设计系统”团队所有。
            {{ !ApiService.isProduction() ? '现在是开发环境' : '现在是正式环境' }}
        </div>`
})
export class AppFooter {
    protected readonly ApiService = ApiService;
}
