import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { AppLogo } from '../../layout/component/app.logo';

@Component({
    selector: 'app-notfound',
    standalone: true,
    imports: [AppLogo, RouterModule, AppFloatingConfigurator, ButtonModule],
    template: `
        <app-floating-configurator />
        <div class="flex items-center justify-center min-h-screen overflow-hidden">
            <div class="flex flex-col items-center justify-center">
                <div class="layout-topbar-logo flex items-center justify-center">
                    <svg appLogo width="60" height="60"></svg>
                </div>
                <div
                    style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, color-mix(in srgb, var(--primary-color), transparent 60%) 10%, var(--surface-ground) 30%)">
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20 flex flex-col items-center"
                         style="border-radius: 53px">
                        <span class="text-primary font-bold text-3xl">404</span>
                        <h1 class="text-surface-900 dark:text-surface-0 font-bold text-3xl lg:text-5xl mb-2">Not
                            Found</h1>
                        <div class="text-surface-600 dark:text-surface-200 mb-8">当前请求的页面不存在或已被删除。
                        </div>
                        <a routerLink="/"
                           class="w-full flex items-center py-8 border-surface-300 dark:border-surface-500 border-b">
                            <span
                                class="flex justify-center items-center border-2 border-primary text-primary rounded-border"
                                style="height: 3.5rem; width: 3.5rem">
                                <i class="pi pi-fw pi-table !text-2xl"></i>
                            </span>
                            <span class="ml-6 flex flex-col">
                                <span
                                    class="text-surface-900 dark:text-surface-0 lg:text-xl font-medium mb-0 block">输入地址错误</span>
                                <span class="text-surface-600 dark:text-surface-200 lg:text-xl">地址区分大小写</span>
                            </span>
                        </a>
                        <a routerLink="/help"
                           class="w-full flex items-center mb-8 py-8 border-surface-300 dark:border-surface-500 border-b">
                            <span
                                class="flex justify-center items-center border-2 border-primary text-primary rounded-border"
                                style="height: 3.5rem; width: 3.5rem">
                                <i class="pi pi-fw pi-question-circle !text-2xl"></i>
                            </span>
                            <span class="ml-6 flex flex-col">
                                <span
                                    class="text-surface-900 dark:text-surface-0 lg:text-xl font-medium mb-0">帮助中心</span>
                                <span
                                    class="text-surface-600 dark:text-surface-200 lg:text-xl">看一下帮助中心<br />是否存在你遇到的问题的解决方式</span>
                            </span>
                        </a>
                        <p-button label="前往门户" routerLink="/portal" />
                    </div>
                </div>
            </div>
        </div>`
})
export class Notfound {
}
