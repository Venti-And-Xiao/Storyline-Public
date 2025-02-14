import { Component, OnInit } from '@angular/core';
import { MessageServiceForComponent } from '../../service/sendMessage';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Button } from 'primeng/button';
import { Toolbar } from 'primeng/toolbar';
import { Dialog } from 'primeng/dialog';
import { InputIcon } from 'primeng/inputicon';
import { IconField } from 'primeng/iconfield';
import { Script } from '../../service/script.service';
import { NgClass, NgForOf, NgIf } from '@angular/common';
import { InputText } from 'primeng/inputtext';
import { DataViewModule } from 'primeng/dataview';
import { SelectButton } from 'primeng/selectbutton';
import { Tag } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { Step, StepList, Stepper } from 'primeng/stepper';
import { Textarea } from 'primeng/textarea';

@Component({
    selector: 'app-edit-storyline',
    standalone: true,
    imports: [
        ToastModule,
        RouterLink,
        Button,
        Toolbar,
        Dialog,
        InputIcon,
        IconField,
        NgIf,
        InputText,
        NgForOf,
        SelectButton,
        Tag,
        FormsModule,
        NgClass,
        DataViewModule,
        Step,
        StepList,
        Stepper,
        Textarea
    ],
    template: `
        <p-toast />

        <p-dialog header="确认" [(visible)]="displayRemoveScriptConfirmationWindow" [style]="{ width: '350px' }"
                  [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除分镜表？</span>
            </div>
            <ng-template #footer>
                <p-button label="No" icon="pi pi-times" (click)="closeConfirmation()" text severity="secondary" />
                <p-button label="Yes" icon="pi pi-check" (click)="deleteTheScript()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <div class="card flex flex-col gap-4">
            <p-toolbar>
                <ng-template #start>
                    <p-button icon="pi pi-fw pi-list" class="mr-2" severity="secondary" text
                              (click)="goBack()"
                              title="返回到剧本列表" />
                    <p-button icon="pi pi-fw pi-home" class="mr-2" severity="secondary" text
                              [routerLink]="['/dashboard']"
                              title="返回到用户面板" />
                </ng-template>

                <ng-template #center>
                    <p-iconfield>
                        <p-inputicon>
                            <i class="pi pi-search"></i>
                        </p-inputicon>
                        <input pInputText placeholder="Search" (input)="filterScripts($event)" />
                    </p-iconfield>
                </ng-template>

                <ng-template #end>
                    <p-button icon="pi pi-info" class="mr-2" severity="secondary" text
                              (click)="showScriptWindow = true; initEditScriptInfoWindow();"
                              title="剧本表信息" />
                    <p-button icon="pi pi-trash" class="mr-2" severity="secondary" text title="删除"
                              (click)="displayRemoveScriptConfirmationWindow = true"
                              *ngIf="!Script.isInTrashBin" />
                    <p-button icon="pi pi-fw pi-eye" class="mr-2" severity="secondary" text title="预览"
                              [routerLink]="['/functions/ViewScript']" [queryParams]="{ id: ScriptId }" />
                    <p-button icon="pi pi-check" class="mr-2" severity="secondary" text title="保存" />
                </ng-template>
            </p-toolbar>
            <div style="height: 0.1em"></div>
            <textarea pTextarea rows="40" cols="30" [(ngModel)]="Script.ScriptContent"
                      placeholder="要写些什么内容好呢？……"></textarea>
        </div>
    `,
    providers: [MessageService]
})
export class EditScript implements OnInit {
    protected ScriptId: any;
    private type: any;
    displayRemoveScriptConfirmationWindow: boolean = false;
    showScriptWindow: boolean;
    Script: Script = {
        ScriptId: BigInt(0),
        ScriptName: '',
        ScriptDescription: '',
        coverUrl: '',
        isInTrashBin: false,
        isFinished: false,
        isPublic: false,
        ScriptContent: ''
    };

    constructor(private messageService: MessageServiceForComponent, private service: MessageService, private route: ActivatedRoute) {
    }

    showInfoViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'info', summary: summary, detail: detail });
    }

    showWarnViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'warn', summary: summary, detail: detail });
    }

    showErrorViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'error', summary: summary, detail: detail });
    }

    showSuccessViaToast(summary: string, detail: string) {
        this.service.add({ severity: 'success', summary: summary, detail: detail });
    }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.ScriptId = params['ScriptId'];
            this.type = params['type'];         // 个人故事线或者团队故事线
        });
    }

    closeConfirmation() {

    }

    initAddScriptNodeWindow() {

    }

    deleteTheScript() {

    }

    filterScripts($event: Event) {

    }

    initEditScriptInfoWindow() {

    }

    goBack() {
        window.history.back();
    }
}
