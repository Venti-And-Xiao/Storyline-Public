import { Component } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { RouterLink } from '@angular/router';
import { Listbox } from 'primeng/listbox';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';

@Component({
    selector: 'app-empty',
    standalone: true,
    imports: [
        Button,
        SelectButton,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        RouterLink,
        Listbox,
        IconField,
        InputIcon,
        InputText
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有剧本</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="scriptOptions" (onOptionClick)="processSelectionFunction($event)"
                                [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建剧本" icon="pi pi-plus"></p-button>
                <p-button label="导入剧本" icon="pi pi-upload"></p-button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter(dt1, $event)" placeholder="Search keyword" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="scripts" [layout]="layout" [rows]="9" [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="md:w-40 relative">
                                    <img class="block xl:block mx-auto rounded w-24 h-24"
                                         src="{{ item.image }}"
                                         [alt]="item.name" />
                                </div>
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span
                                                class="font-medium text-surface-500 dark:text-surface-400 text-sm">{{ item.owner }}</span>
                                            <div class="text-lg font-medium mt-2">{{ item.name }}</div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" [routerLink]="['/functions/editStoryline']"
                                                      [queryParams]="{id: item.id}"></p-button>
                                            <p-button icon=" pi pi-eye
                                            " severity="info" styleClass="h-full"
                                                      [routerLink]="['/functions/ViewStoryline']"
                                                      [queryParams]="{id: item.id}"></p-button>
                                            <p-button icon="pi pi-cog" styleClass="h-full"
                                                      severity="warn"></p-button>
                                        </div>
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
    layout: 'list' | 'grid' = 'list';
    listboxValue: any | undefined;
    listboxValues = [];
    dt1 = [];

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

    onGlobalFilter(dt1: any, $event: Event) {

    }
}
