import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';

@Component({
    selector: 'hero-widget',
    imports: [ButtonModule, RippleModule],
    template: `
        <div
            id="hero"
            class="flex flex-col pt-6 px-6 lg:px-20 overflow-hidden"
            style="background: linear-gradient(0deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.2)), radial-gradient(77.36% 256.97% at 77.36% 57.52%, rgb(238, 239, 175) 0%, rgb(195, 227, 250) 100%); clip-path: ellipse(150% 87% at 93% 13%)"
        >
            <div class="mx-6 md:mx-20 mt-0 md:mt-6">
                <h1 class="text-6xl font-bold text-gray-900 leading-tight"><span
                    class="font-light block">Storyline</span>新一代影视故事线编写工具</h1>
                <p class="font-normal text-2xl leading-normal md:mt-4 text-gray-700">
                    一个想要整合多个功能的影视故事线编写工具</p>
            </div>
            <div class="flex justify-center md:justify-end">
                <img src="/assets/img/008pCFvqgy1hynzze9k6gj30e80e841k.jpg" alt="Hero Image" style="width: 609px; height: 337px;"
                     class="w-9/12 md:w-auto" />
            </div>
        </div>
    `
})
export class HeroWidget {
}
