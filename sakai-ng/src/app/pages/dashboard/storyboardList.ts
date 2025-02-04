import { Component, OnInit } from '@angular/core';
import { Button } from 'primeng/button';
import { SelectButton, SelectButtonChangeEvent } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf } from '@angular/common';
import { DataView } from 'primeng/dataview';
import { RouterLink } from '@angular/router';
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
        IconField,
        InputIcon,
        InputText
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有分镜表</div>
            <div class="flex w-full gap-4 items-center">
                <p-selectbutton [(ngModel)]="selectedOption"
                                [options]="scriptOptions"
                                (onChange)="processSelectbuttonChange($event)" [allowEmpty]="false">
                </p-selectbutton>
                <p-button label="创建分镜表" icon="pi pi-plus"></p-button>
                <p-button label="导入分镜表" icon="pi pi-upload"></p-button>
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" (input)="onGlobalFilter($event)" placeholder="Search keyword" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="storyboards" [layout]="layout" [rows]="9" [paginator]="true">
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
export class StoryboardList implements OnInit {

    scriptOptions = [
        { label: '所有', value: 'all' },
        { label: '个人', value: 'personal' },
        { label: '团队', value: 'team' }
    ];
    selectedOption = 'all';
    storyboards = [];
    originalStoryboards = [];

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

    showPersonalScripts() {
        fetch('http://127.0.0.1:5000/api/storyboard/list?type=personal', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showAllScripts() {
        fetch('http://127.0.0.1:5000/api/storyboard/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    showTeamScripts() {
        fetch('http://127.0.0.1:5000/api/storyboard/list?type=team', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    ngOnInit(): void {
        fetch('http://127.0.0.1:5000/api/storyboard/list?type=all', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            this.storyboards = data.data;
            this.originalStoryboards = [...this.storyboards];
        }).catch((error) => {
            console.error('Error:', error);
        });
    }

    onGlobalFilter($event: Event) {
        let keyword = ($event.target as HTMLInputElement).value;
        if (keyword === '') {
            this.storyboards = this.originalStoryboards;
        } else {
            this.storyboards = this.originalStoryboards.filter((item: any) => item.name.includes(keyword) || item.owner.includes(keyword));
        }
    }

    processSelectbuttonChange($event: SelectButtonChangeEvent) {
        let selectedOption = $event.value;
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
        this.originalStoryboards = [...this.storyboards];
    }
}
