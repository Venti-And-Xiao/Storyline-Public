import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Button } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { NgClass, NgForOf, CurrencyPipe, DatePipe, NgIf} from '@angular/common';
import { DataView } from 'primeng/dataview';
import { RouterLink } from '@angular/router';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { Customer } from '../service/customer.service';
import { Inspiration } from '../service/inspiration.service';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'app-empty',
    standalone: true,
    imports: [
        Button,
        FormsModule,
        NgForOf,
        DataView,
        NgClass,
        RouterLink,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Tag,
        NgClass,
    ],
    template: `
        <div class="card">
            <div class="font-semibold text-xl mb-4">所有灵感</div>
            <div class="flex w-full gap-4 items-center">
                <p-iconfield iconPosition="left" class="ml-auto">
                    <p-inputicon>
                        <i class="pi pi-search"></i>
                    </p-inputicon>
                    <input pInputText type="text" #filterInput (input)="onFilterInputChange(filterInput.value)" placeholder="请输入标题或标签" />
                </p-iconfield>
            </div>
            <div style="height: 10px"></div>
            <p-dataview [value]="inspiration1" 
                    [layout]="layout" 
                    [rows]="9" 
                    [paginator]="true">
                <ng-template #list let-items>
                    <div class="flex flex-col">
                        <div *ngFor="let item of items; let i = index; let inspiration of filteredInspirations">
                            <div class="flex flex-col sm:flex-row sm:items-center p-6 gap-4"
                                 [ngClass]="{ 'border-t border-surface': i !== 0 }">
                                <div class="flex flex-col md:flex-row justify-between md:items-center flex-1 gap-6">
                                    <div class="flex flex-row md:flex-col justify-between items-start gap-2">
                                        <div>
                                            <span class="font-medium  dark:text-surface-400 text-lg">{{ item.topic }}</span>
                                            <div class="mt-2" style=" width: 100px">
                                                <p-tag [value]="item.tag" styleClass="dark:!bg-surface-900" />
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex flex-col gap-8">
                                        <span class="font-medium text-surface-500 dark:text-surface-400 text-medium" style=" width: 200px white-space: nowrap overflow: hidden text-overflow: ellipsis">
                                            {{ item.content }}</span>
                                    </div>
                                    <div class="flex flex-col md:items-end gap-8">
                                        <div class="flex flex-row-reverse md:flex-row gap-2">
                                            <p-button icon="pi pi-pencil" styleClass="h-full"
                                                      severity="primary" [routerLink]="['/functions/editStoryline']"
                                                      [queryParams]="{id: item.id}"></p-button>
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
export class WatchInspiration implements OnInit{
    @ViewChild('filter') filter!: ElementRef;
    
        teamIntro: string = '';
        teamId: string = '';
    
        selectedTab = 1;
    
        inspiration1: Inspiration[] = [];
        statuses: any[] = [];
        loading: boolean = false;
        isAMemberOfTeam: boolean = true;
        layout: 'list' | 'grid' = 'list';
        dt1 = [];
    
        scripts = [];
        storylines = [];
        storyboards = [];
        filteredInspirations: any[] = [];
    
        onFilterInputChange(filterValue: string) {
            this.filteredInspirations = this.inspiration1.filter(item => {
                return (item.topic?.toString().toLowerCase().includes(filterValue.toLowerCase()) ||
                        item.tag?.toString().toLowerCase().includes(filterValue.toLowerCase()));
            });
        }
    
        ngOnInit(): void { {
                fetch('http://127.0.0.1:5000/api/team/inspiration', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Cookies': document.cookie
                    }
                }).then(response => response.json()).then(data => {
                    if (data.status === 'success') {
                        this.inspiration1 = data.data;
                        console.log(this.inspiration1);
                    }
                });
            }
            this.filteredInspirations = [...this.inspiration1];
        }
}