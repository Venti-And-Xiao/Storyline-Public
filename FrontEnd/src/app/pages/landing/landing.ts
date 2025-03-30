import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RippleModule } from 'primeng/ripple';
import { StyleClassModule } from 'primeng/styleclass';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TopbarWidget } from './components/topbarwidget.component';
import { HeroWidget } from './components/herowidget';
import { FeaturesWidget } from './components/featureswidget';
import { PricingWidget } from './components/pricingwidget';
import { Title } from '@angular/platform-browser';
import { ApiService } from '../../layout/service/api.service';

@Component({
    selector: 'app-landing',
    standalone: true,
    imports: [RouterModule, TopbarWidget, HeroWidget, FeaturesWidget, PricingWidget, RippleModule, StyleClassModule, ButtonModule, DividerModule],
    template: `
        <div class="bg-surface-0 dark:bg-surface-900">
            <div id="home" class="landing-wrapper overflow-hidden">
                <topbar-widget
                    class="py-6 px-6 mx-0 md:mx-12 lg:mx-20 lg:px-20 flex items-center justify-between relative lg:static" />
                <hero-widget />
                <features-widget />
                <!--                <highlights-widget />-->
                <pricing-widget />
                <!--                <footer-widget />-->
            </div>
            <div class="layout-footer w-full bg-surface-0 dark:bg-surface-900">
                Storyline 产品的所有权和运营权归“基于flask的影视故事线设计系统”团队所有。
                
                {{ !ApiService.isProduction() ? '现在是开发环境' : '现在是正式环境' }}
            </div>
        </div>

    `
})
export class Landing implements OnInit {

    constructor(private titleService: Title) {
    }

    ngOnInit() {
        fetch(ApiService.getApiUrl() + '/api/user/verifyLogin', {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                window.location.href = '/portal';
            }
        });
        this.titleService.setTitle('Storyline | 新一代影视故事线设计系统');
    }

    protected readonly ApiService = ApiService;
}
