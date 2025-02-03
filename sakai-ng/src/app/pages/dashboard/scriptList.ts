import { Component } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, NgStyle, NgTemplateOutlet } from '@angular/common';
import { Carousel } from 'primeng/carousel';
import { Tag } from 'primeng/tag';
import { DataView } from 'primeng/dataview';

@Component({
    selector: 'app-empty',
    standalone: true,
    imports: [
        Button,
        SelectButton,
        FormsModule,
        NgForOf,
        NgTemplateOutlet,
        Button,
        Carousel,
        Tag,
        NgStyle,
        Button,
        DataView,
        NgForOf,
        SelectButton,
        Tag,
        NgClass
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有剧本</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption" ariaLabel="Select a script"
                                [options]="scriptOptions" (onOptionClick)="processSelectionFunction($event)">
                </p-selectbutton>
                <p-button label="创建剧本" icon="pi pi-plus" pc355></p-button>
                <p-button label="导入剧本" icon="pi pi-upload" pc355></p-button>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="scripts" [layout]="layout" [rows]="9" [paginator]="true">

                <ng-template #grid let-items>
                    <div class="grid grid-cols-12 gap-4">
                        <div *ngFor="let item of items; let i = index"
                             class="col-span-12 sm:col-span-6 lg:col-span-4 p-2">
                            <div
                                class="p-6 border border-surface-200 dark:border-surface-700 bg-surface-0 dark:bg-surface-900 rounded flex flex-col">
                                <div class="bg-surface-50 flex justify-center rounded p-6">
                                    <div class="relative mx-auto">
                                        <img class="rounded w-full"
                                             src="{{ item.image }}"
                                             [alt]="item.name" style="max-width: 300px" />
                                        <div class="absolute bg-black/70 rounded-border"
                                             [style]="{ left: '4px', top: '4px' }">
                                        </div>
                                    </div>
                                </div>
                                <div class="pt-6">
                                    <div class="flex flex-row justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.category }}</span>
                                            <div class="text-lg font-medium mt-1">{{ item.owner }}</div>
                                        </div>
                                    </div>
                                </div>
                                <div class="flex flex-col gap-6 mt-2">
                                    <span class="text-2xl font-semibold">{{ item.name }}</span>
                                    <div class="flex gap-2 justify-end">
                                        <p-button icon=" pi pi-pencil
                                    " styleClass="h-ful"></p-button>
                                        <p-button icon="pi pi-cog" styleClass="h-full"
                                                  [outlined]="true"></p-button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </ng-template>
            </p-dataview>
        </div>
    `
})
export class ScriptList {
    scriptOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption: string = 'all';
    lastSelectedOption: string = 'all';
    scripts = [
        {
            name: '剧本1',
            owner: '作者1',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本2',
            owner: '作者2',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本3',
            owner: '作者3',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本1',
            owner: '作者1',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本2',
            owner: '作者2',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本3',
            owner: '作者3',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本1',
            owner: '作者1',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本2',
            owner: '作者2',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        },
        {
            name: '剧本3',
            owner: '作者3',
            image: 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg'
        }
    ];

    carouselResponsiveOptions: any[] = [
        {
            breakpoint: '1024px',
            numVisible: 3,
            numScroll: 3
        },
        {
            breakpoint: '768px',
            numVisible: 2,
            numScroll: 2
        },
        {
            breakpoint: '560px',
            numVisible: 1,
            numScroll: 1
        }
    ];
    layout: 'list' | 'grid' = 'grid';

    showPersonalScripts() {

    }

    showAllScripts() {

    }

    showTeamScripts() {

    }


    processSelectionFunction($event: SelectButtonChangeEvent) {
        let selectedEvent = $event;
        // @ts-ignore
        let selectedOption = selectedEvent['option']['value'];

        switch (selectedOption) {
            case 'all':
                this.showAllScripts();
                this.selectedOption = 'all';
                break;
            case 'personal':
                this.showPersonalScripts();
                this.selectedOption = 'personal';
                break;
            case 'team':
                this.showTeamScripts();
                this.selectedOption = 'team';
                break;
        }
        console.log('Selected option: ' + selectedOption);
    }
}
