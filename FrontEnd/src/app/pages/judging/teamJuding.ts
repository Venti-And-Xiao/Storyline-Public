import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { ActivatedRoute } from '@angular/router';
import { TalentsDemand } from '../service/talentsdemand.service';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { Title } from '@angular/platform-browser';
import { CheckboxModule } from 'primeng/checkbox';
import { ItemsRequirement } from '../service/ItemsRequirement.service';
import { invitation } from '../service/invitation.service';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-team-management',
    standalone: true,
    imports: [
        NgIf,
        FormsModule,
        InputText,
        TableModule,
        Tag,
        Button,
        InputTextarea,
        ToastModule,
        Dialog,
        CheckboxModule
    ],
    template: `
        <p-toast />
        <div class="flex flex-col items-center h-full w-full">
            <div class="card w-full flex flex-col">
                <div class="flex gap-4">
                    <img class="rounded" style="width: 7rem; height: 7rem; margin-left: 0.4rem;"
                         src="https://tvax4.sinaimg.cn/large/008pCFvqgy1hxx5523desj30bz0bz45a.jpg" alt="Avatar" />
                    <span class="font-semibold text-2xl">&nbsp;</span>
                    <div class="flex flex-col gap-2">
                        <span class="text-sx"><br></span>
                        <span class="font-semibold text-2xl">{{ teamName }}</span>
                        <span class="text-sx">{{ teamDescription }}</span>
                        <div style="padding-top: 0.6rem;"></div>
                        <div class="flex gap-2">
                        </div>
                    </div>
                </div>
                <div style="padding-top: 2rem;"></div>
                <div class="flex flex-col w-full items-center">
                    <div  class="w-full flex flex-col gap-3">
                        <span class="font-semibold text-xl">申请表状态</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <p-tag value="未提交" severity="info" *ngIf="ApplicationStatus === '未提交' || !ApplicationStatus || ApplicationStatus === ''"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="审核中" severity="warn" *ngIf="ApplicationStatus === '审核中' || ApplicationStatus === '等待审核'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="已通过" severity="success" *ngIf="ApplicationStatus === '通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="未通过" severity="danger" *ngIf="ApplicationStatus === '不通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <div></div>
                        <span class="font-semibold text-xl">基础信息</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <!-- 分为两栏，用于显示团队的基本信息，团队名称、团队描述、联系邮箱、联系电话、联系微信、位置、团队标志 -->
                        <div class="grid grid-cols-2 gap-4">
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">团队名称</span>
                                <p>{{ teamName }}</p>
                                <span class="font-semibold text-base">团队描述</span>
                                <p>{{ teamDescription }}</p>
                                <span class="font-semibold text-base">联系邮箱</span>
                                <p>{{ theEmailOfTeam }}</p>
                                
                            </div>
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">联系微信</span>
                                <p>{{ theWechatOfTeam }}</p>
                                <span class="font-semibold text-base">位置</span>
                                <p>{{ location }}</p>
                                <span class="font-semibold text-base">联系电话</span>
                                <p>{{ thePhoneOfTeam }}</p>
                            </div>
                        </div>
                        <div></div>
                        <span class="font-semibold text-xl">代表作</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <div class="flex" style="height: auto;">
                            <textarea pInputTextarea type="text" [(ngModel)]="RepresentativeWorksOfTeam" placeholder="代表作"
                                style="width: 100%; height: 20em;" readonly></textarea>
                        </div>
                        <div></div>
                        <span class="font-semibold text-xl">团队历史</span>
                        <div class="flex" style="height: auto;">
                            <textarea pInputTextarea type="text" [(ngModel)]="theHistoryOfTheTeam" placeholder="代表作"
                                style="width: 100%; height: 20em;" readonly></textarea>
                        </div>
                        <div></div>
                        <span class="font-semibold text-xl">团队的媒体</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <div class="flex" style="height: auto;">
                            <textarea pInputTextarea type="text" [(ngModel)]="SocialMediaOfTheTeam" placeholder="代表作"
                                style="width: 100%; height: 20em;" readonly></textarea>
                        </div>
                        <div class="flex gap-4">
                            <p-button label="通过" icon="pi pi-check" (click)="approveApplication()"
                                severity="success"></p-button>
                            <p-button label="驳回" icon="pi pi-eraser" (click)="rejected = true"
                                severity="danger"></p-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <p-dialog header="驳回原因" [(visible)]="rejected"
                  [style]="{ width: '450px', height: '470px' }"
                  [modal]="true" [resizable]="true">
            <div class="flex gap-2 flex-col">
                <div class="flex gap-2 flex-col">
                    <label for="StoryboardDescription" class="p-d-block text-lg">内容（必填）</label>
                    <textarea pInputText type="text" class="w-3/5" [(ngModel)]="rejectedReason"
                              [style]="{ height: '5vw' }"></textarea>
                </div>
                <div class="flex gap-2 flex-col">
                </div>
                <div class="flex gap-3">
                    <p-button label="确定" icon="pi pi-check" text
                              severity="primary"
                              outlined (click)="rejectApplication()" />
                    <p-button label="取消" icon="pi pi-times" (click)="rejected = false" text
                              severity="secondary" />
                </div>
            </div>
        </p-dialog>
    `,
    providers: [MessageService]
})
export class TeamJudging implements OnInit {

    @ViewChild('filter') filter!: ElementRef;

    teamId: any;
    teamIntro: string = '请写上团队介绍';
    status: any;
    ViewTeamIntroduce: any;

    selectedTab = 1;
    showUpdateRequirementsForItemsWindow: boolean = false;
    talentsdemand1: TalentsDemand[] = [];
    originalTalentsdemand1: TalentsDemand[] = [];
    displayDeleteTeamDialog = false;
    newTalentsdemand1: TalentsDemand = {};
    displayExitTeamDialog: boolean = false;
    representatives: any[] = [];
    statuses: any[] = [];
    activityValues: number[] = [0, 100];
    loading: boolean = false;
    isAMemberOfTeam: boolean = false;
    showTalentsdemand1Window: boolean = false;
    layout: 'list' | 'grid' = 'list';
    meanOfPayments: { label: string, value: number }[] = [{ label: '元/天', value: 1 }, { label: '元/部', value: 2 }];
    selectedMeanOfPayments: { label: string, value: number } = { label: '元/天', value: 1 };
    displayDeleteTalentsdemandDialog: boolean = false;
    selectedToDeleteTalentsdemandId: any;
    selectToUpdatetalentsdemandId: any;
    selectedCondition: { label: string, value: number } = { label: '未开始', value: 1 };
    // 1为未开始，2为进行中，3为已结束
    conditions: { label: string, value: number }[] = [{ label: '未开始', value: 1 }, {label: '进行中',value: 2}, { label: '已结束', value: 3 }];

    scripts = [];
    storylines = [];
    storyboards = [];
    showUpdateTalentsdemand1Window: boolean;
    switchValue: any;
    quillConfig = {
        toolbar: [
            ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
            ['blockquote', 'code-block'],
            [{ 'header': 1 }, { 'header': 2 }],               // custom button values
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            //[{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript
            //[{ 'indent': '-1'}, { 'indent': '+1' }],          // outdent/indent
            //[{ 'direction': 'rtl' }],                         // text directio
            [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
            [{ 'font': [] }],
            //[{ 'align': [] }],
            ['clean']                                         // remove formatting button
            // ['link', 'image', 'video']                         // link and image, video
        ],
        styles: {
            'ql-editor': {
                'font-size': '15px' // 设置默认字体大小
            }
        },
        keyboard: {
            bindings: {
                handleEnter: {
                    key: 13,
                    handler: function(range, context) {
                        const quill = this.quill;
                        const currentFormat = quill.getFormat(range.index);
                        quill.insertText(range.index, '\n', currentFormat);
                        quill.setSelection(range.index + 1);
                        return false;
                    }
                }
            }
        }
    };
    RequirementsForItems: ItemsRequirement[];
    originalRequirementsForItems: ItemsRequirement[];
    showRequirementsForItemsWindow: boolean = false;
    newRequirementForItems: ItemsRequirement = {};
    selectedRequirementForItemsStatus: { label: string, value: number } = { label: '未开始', value: 1 };
    selectedRequirementForItemsMeanOfPayments: { label: string, value: number } = { label: '元/天', value: 1 };
    RequirementForItemsMeanOfPayments: { label: string, value: number }[] = [{
        label: '元/天',
        value: 1
    }, { label: '元/月', value: 2 }];
    displayDeleteRequirementForItemsDialog: boolean = false;
    selectedRequirementForItems: any;
    invitations: invitation[];
    originalInvitations: invitation[];
    teamName: any;
    teamDescription: any;
    theEmailOfTeam: any;
    theWechatOfTeam: any;
    location: any;
    thePhoneOfTeam: any;
    RepresentativeWorksOfTeam: any;
    theHistoryOfTheTeam: any;
    SocialMediaOfTheTeam: any;
    rejectedReason: any;
    ApplicationId: any;
    teamAvatar: any;
    ApplicationStatus: any;
    rejected: boolean = false;


    clear(table: Table) {
        table.clear();
        this.filter.nativeElement.value = '';
    }

    onGlobalFilter(event: Event) {
        this.talentsdemand1 = this.originalTalentsdemand1.filter((talentsdemand1) => {
            return talentsdemand1.position.toLowerCase().includes((event.target as HTMLInputElement).value.toLowerCase());
        });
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


    constructor(private route: ActivatedRoute, private service: MessageService, private titleService: Title) {
    }

    loadApplication() {
        fetch('http://127.0.0.1:5000/api/judgingTeam/ApplicationDetail', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            credentials: 'include',
            body: JSON.stringify({
              ApplicationId: this.ApplicationId,
              RejectedReason: this.rejectedReason
            })
        }).then(response => response.json()).then(data => {
            let data1 = data.data;
            console.log(data.data)
            if (data.status === 'success') {
                this.teamName = data1.teamName;
                this.teamId = data1.teamId;
                this.teamAvatar=data1.teamAvatar;
                this.teamDescription = data1.teamDescription;
                this.theEmailOfTeam = data1.theEmailOfTeam;
                this.theWechatOfTeam = data1.theWechatOfTeam;
                this.location = data1.location;
                this.thePhoneOfTeam = data1.thePhoneOfTeam;
                this.RepresentativeWorksOfTeam = data1.RepresentativeWorksOfTeam;
                this.theHistoryOfTheTeam = data1.theHistoryOfTheTeam;
                this.SocialMediaOfTheTeam = data1.SocialMediaOfTheTeam;
                this.ApplicationStatus = data1.ApplicationStatus;
            } else {
                this.showErrorViaToast('获取信息失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取信息失败', error);
        });
    }

    ngOnInit() {
        this.ApplicationId = this.route.snapshot.queryParams['ApplicationId'];
        console.log(this.ApplicationId);
        this.loadApplication();
    }

    approveApplication(){
        fetch('http://127.0.0.1:5000/api/judgingTeam/Approve', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
              },
              credentials: 'include',
              body: JSON.stringify({
                ApplicationId: this.ApplicationId,
                RejectedReason: this.rejectedReason
              })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('操作成功', data.message);
                this.loadApplication();
            } else {
                this.showWarnViaToast('操作失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('操作失败', error);
        });
    }

    rejectApplication(){
        fetch('http://127.0.0.1:5000/api/judgingTeam/Reject', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
              },
              credentials: 'include',
              body: JSON.stringify({
                ApplicationId: this.ApplicationId,
                RejectedReason: this.rejectedReason
              })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('操作成功', data.message);
                this.rejected=false
                this.loadApplication();
            } else {
                this.showWarnViaToast('操作失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('操作失败', error);
        });
    }
}