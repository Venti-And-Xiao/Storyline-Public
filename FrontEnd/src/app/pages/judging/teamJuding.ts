import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Tab, TabList, Tabs } from 'primeng/tabs';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button, ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { ActivatedRoute } from '@angular/router';
import { TalentsDemand } from '../service/talentsdemand.service';
import { InputTextarea } from 'primeng/inputtextarea';
import { marked } from 'marked';
import { Base64 } from '../../../base64';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Dialog } from 'primeng/dialog';
import { timeout } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { Select } from 'primeng/select';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import { QuillEditorComponent } from 'ngx-quill';
import Quill from 'quill';
import { ApiService } from '../../layout/service/api.service';
import { ItemsRequirement } from '../service/ItemsRequirement.service';
import { invitation } from '../service/invitation.service';

function parseMarkdown(markdown: string): string | Promise<string> {
    return marked(markdown);
}

@Component({
    selector: 'app-team-management',
    standalone: true,
    imports: [
        TabList,
        Tabs,
        Tab,
        NgIf,
        FormsModule,
        ButtonDirective,
        IconField,
        InputIcon,
        InputText,
        TableModule,
        Tag,
        Button,
        InputTextarea,
        ToastModule,
        Dialog,
        Select,
        CheckboxModule,
        QuillEditorComponent
    ],
    template: `
        <p-toast />
        <div class="flex flex-col items-center h-full w-full">
            <div class="card w-full flex flex-col">
                <div class="flex gap-4">
                    <img class="rounded" style="width: 7rem; height: 7rem; margin-left: 0.4rem;"
                         src="https://tvax4.sinaimg.cn/large/008pCFvqgy1hxx5523desj30bz0bz45a.jpg" alt="Avatar" />
                    <div class="flex flex-col gap-2">
                        <span class="font-semibold text-2xl">{{ data['teamName'] }}</span>
                        <span class="text-sx">{{ data['teamDescription'] }}</span>
                        <div style="padding-top: 0.6rem;"></div>
                        <div class="flex gap-2">
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['location'] && data['location'] !== 'None'">
                                <svg viewBox="0 0 16 16" version="1.1" aria-hidden="true" class="pi-fw">
                                    <path
                                        d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132v-.001a5 5 0 1 0-7.072 7.072L8 14.07l3.536-3.534a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 9Z"></path>
                                </svg>
                                <span class="text-sm">{{ data['location'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['location'] && data['location'] !== 'None'"></div>
                            <div class="flex items-center gap-1"
                                 *ngIf="data['theEmailOfTeam'] && data['theEmailOfTeam'] !== 'None'">
                                <i class="pi pi-fw pi-envelope" title="邮箱"></i>
                                <span class="text-base text-gray-400">{{ data['theEmailOfTeam'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['theEmailOfTeam'] && data['theEmailOfTeam'] !== 'None'"></div>
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['theWechatOfTeam'] && data['theWechatOfTeam'] !== 'None'">
                                <svg t="1738759745007" class="icon" viewBox="0 0 1194 1024" version="1.1"
                                     xmlns="http://www.w3.org/2000/svg" p-id="1459" width="16" height="16">
                                    <path
                                        d="M728.064 535.296a35.498667 35.498667 0 1 1-70.912 0 35.498667 35.498667 0 0 1 70.912 0M974.08 535.296a35.498667 35.498667 0 1 1-70.997333 0 35.498667 35.498667 0 0 1 70.997333 0"
                                        fill="#2c2c2c" p-id="1460"></path>
                                    <path
                                        d="M902.144 930.133333l-6.656 1.450667a594.176 594.176 0 0 1-18.602667 3.669333c-26.453333 4.778667-44.629333 6.826667-64 6.144-167.850667-5.546667-298.666667-87.893333-351.061333-218.709333a446.464 446.464 0 0 1-6.826667-19.114667l-1.962666-6.058666a199.68 199.68 0 0 1-3.84-13.653334 338.858667 338.858667 0 0 1-9.216-75.690666c0-171.008 157.013333-305.92 354.304-314.709334l8.874666-0.682666c7.850667-0.597333 12.970667-0.853333 18.773334-0.853334H836.693333l9.301334 0.170667c188.16 14.677333 340.394667 156.672 340.394666 323.925333 0 78.336-38.826667 155.733333-109.653333 222.293334a303.530667 303.530667 0 0 1-7.082667 6.4l9.984 71.082666a49.152 49.152 0 0 1-69.12 58.453334l-98.816-46.421334a582.485333 582.485333 0 0 1-9.472 2.304z m220.16-314.026666c0-131.754667-124.586667-247.978667-279.125333-260.096H821.930667c-3.754667 0-7.68 0.085333-13.994667 0.597333l-10.666667 0.768C631.466667 364.8 503.978667 474.453333 503.978667 608.256c0 18.773333 2.730667 40.874667 7.509333 60.842667 0.597333 2.474667 1.450667 5.632 2.56 9.216l1.706667 4.949333c2.133333 6.570667 4.266667 12.629333 5.632 15.957333 42.325333 105.728 149.930667 173.397333 293.717333 178.176 13.738667 0.512 28.16-1.109333 50.346667-5.12a531.626667 531.626667 0 0 0 16.64-3.242666l5.632-1.28c4.693333-1.109333 8.448-1.962667 19.370666-4.778667a32 32 0 0 1 21.418667 2.133333l85.248 40.106667-9.984-69.290667a32 32 0 0 1 13.909333-31.232c1.194667-0.853333 8.618667-6.912 15.189334-13.056 58.709333-55.210667 89.429333-116.394667 89.429333-175.616z m-1109.333333-237.909334C12.970667 171.52 206.677333 5.376 442.709333 5.376c208.384 0 394.24 130.304 431.872 306.090667 1.28 5.973333 1.28 11.264 0.512 16.896a32 32 0 0 1-63.658666-5.973334C779.178667 179.2 621.482667 69.376 442.709333 69.376 240.042667 69.376 76.970667 209.152 76.970667 378.282667c0 89.941333 46.165333 171.52 136.021333 237.568a32 32 0 0 1 11.434667 35.84l-23.296 69.973333 104.96-48.896a32 32 0 0 1 22.442666-1.706667l5.461334 1.706667c54.357333 11.093333 76.288 14.506667 108.714666 14.506667a200.789333 200.789333 0 0 0 32.256-4.010667c-0.512 0.170667-1.536 0.512-2.730666 1.536a33.109333 33.109333 0 0 1 39.253333 1.109333 32 32 0 0 1 5.376 44.970667c-11.776 14.848-47.36 20.309333-74.24 20.309333-37.12 0-62.037333-3.584-119.893333-15.530666L198.570667 793.6a49.493333 49.493333 0 0 1-68.949334-59.733333l26.88-80.64C62.976 577.706667 12.970667 482.986667 12.970667 378.197333z"
                                        fill="#2c2c2c" p-id="1461"></path>
                                    <path
                                        d="M344.576 254.378667a44.373333 44.373333 0 1 1-88.746667 0.085333 44.373333 44.373333 0 0 1 88.746667 0M636.586667 254.378667a44.373333 44.373333 0 1 1-88.746667 0.085333 44.373333 44.373333 0 0 1 88.746667 0"
                                        fill="#2c2c2c" p-id="1462"></path>
                                </svg>
                                <span class="text-base text-gray-400">{{ data['theWechatOfTeam'] }}</span>
                            </div>
                            <div style="padding-left: 0.5rem;"
                                 *ngIf="data['theWechatOfTeam'] && data['theWechatOfTeam'] !== 'None'"></div>
                            <div class="flex gap-1 items-center"
                                 *ngIf="data['thePhoneOfTeam'] && data['thePhoneOfTeam'] !== 'None'">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24">
                                    <path fill="currentColor"
                                          d="M17 19h2V5h-2zM7 14q.425 0 .713-.288T8 13t-.288-.712T7 12t-.712.288T6 13t.288.713T7 14m0 3q.425 0 .713-.288T8 16t-.288-.712T7 15t-.712.288T6 16t.288.713T7 17m0-6h6q.425 0 .713-.288T14 10V8q0-.425-.288-.712T13 7H7q-.425 0-.712.288T6 8v2q0 .425.288.713T7 11m3 3q.425 0 .713-.288T11 13t-.288-.712T10 12t-.712.288T9 13t.288.713T10 14m0 3q.425 0 .713-.288T11 16t-.288-.712T10 15t-.712.288T9 16t.288.713T10 17m3-3q.425 0 .713-.288T14 13t-.288-.712T13 12t-.712.288T12 13t.288.713T13 14m0 3q.425 0 .713-.288T14 16t-.288-.712T13 15t-.712.288T12 16t.288.713T13 17m2 1V6H5v12zm2 3q-.575 0-1.012-.275T15.275 20H5q-.825 0-1.412-.587T3 18V6q0-.825.588-1.412T5 4h10.275q.275-.45.713-.725T17 3h2q.825 0 1.413.588T21 5v14q0 .825-.587 1.413T19 21zM5 18V6z" />
                                </svg>
                                <span class="text-base text-gray-400">{{ data['thePhoneOfTeam'] }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div style="padding-top: 2rem;"></div>
                <div class="flex flex-col w-full items-center">
                    <div  class="w-full flex flex-col gap-3">
                        <span class="font-semibold text-xl">申请表状态</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <p-tag value="未提交" severity="info" *ngIf="status === '未提交' || !status || status === ''"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="审核中" severity="warn" *ngIf="status === '审核中' || status === '等待审核'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="已通过" severity="success" *ngIf="status === '通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <p-tag value="未通过" severity="danger" *ngIf="status === '不通过'"
                               [style]="{width: '4.5rem', height: '2rem'}"></p-tag>
                        <div></div>
                        <span class="font-semibold text-xl">基础信息（请到团队信息中修改）</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <!-- 分为两栏，用于显示团队的基本信息，团队名称、团队描述、联系邮箱、联系电话、联系微信、位置、团队标志 -->
                        <div class="grid grid-cols-2 gap-4">
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">团队名称</span>
                                <p>{{ data['teamName'] }}</p>
                                <span class="font-semibold text-base">团队描述</span>
                                <p>{{ data['teamDescription'] }}</p>
                                <span class="font-semibold text-base">联系邮箱</span>
                                <p>{{ data['theEmailOfTeam'] }}</p>
                                <span class="font-semibold text-base">联系电话</span>
                                <p>{{ data['thePhoneOfTeam'] }}</p>
                            </div>
                            <div class="flex flex-col gap-4">
                                <span class="font-semibold text-base">联系微信</span>
                                <p>{{ data['theWechatOfTeam'] }}</p>
                                <span class="font-semibold text-base">位置</span>
                                <p>{{ data['location'] }}</p>
                                <span class="font-semibold text-base">团队标志</span>
                                <p>{{ data['teamAvatar'] }}</p>
                            </div>
                        </div>
                        <div></div>
                        <span class="font-semibold text-xl">代表作</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onRepresentativesEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div></div>
                        <span class="font-semibold text-xl">团队历史</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onThisTeamHistoryEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div></div>
                        <span class="font-semibold text-xl">团队的媒体</span>
                        <div class="w-full border-b border-surface h-1/6"></div>
                        <quill-editor (onEditorCreated)="onThisTeamMediaEditorCreated($event)"
                                      placeholder=""
                                      [modules]="quillConfig">
                        </quill-editor>
                        <div class="flex gap-4">
                            <p-button label="保存" icon="pi pi-check"></p-button>
                            <p-button label="清空" icon="pi pi-times"></p-button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class TeamJudging implements OnInit {

    @ViewChild('filter') filter!: ElementRef;

    teamId: string = '';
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
    conditions: { label: string, value: number }[] = [{ label: '未开始', value: 1 }, {
        label: '进行中',
        value: 2
    }, { label: '已结束', value: 3 }];

    scripts = [];
    storylines = [];
    storyboards = [];
    data = {
        'isInTeam': false,
        'memberCount': 0,
        'permission': '游客',
        'scriptCountAll': 0,
        'scriptCountDoing': 0,
        'scriptCountDone': 0,
        'scriptCountTrash': 0,
        'storyboardCountAll': 0,
        'storyboardCountDoing': 0,
        'storyboardCountDone': 0,
        'storyboardCountTrash': 0,
        'storylineCountAll': 0,
        'storylineCountDoing': 0,
        'storylineCountDone': 0,
        'storylineCountTrash': 0,
        'teamAvatar': 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg',
        'teamDescription': '一个神奇的团队',
        'teamName': '神奇的团队',
        'theEmailOfTeam': '23',
        'thePhoneOfTeam': '23',
        'location': null,
        'theWechatOfTeam': null,
        'teamIntroduce': '<p>一个神奇的团队</p>',
        'isAMemberOfTeam': false
    };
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

    ngOnInit() {
        this.selectedTab = 5;
        this.route.queryParams.subscribe(params => {
            this.teamId = params['teamid'];
            if (this.teamId === '' || this.teamId === undefined) {
                window.location.href = '/teams/list';
            }
        });
        fetch(ApiService.getApiUrl() + '/api/team/teamInfo?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.data = data.teamInfo;
                if (!this.data['isAMemberOfTeam']) {
                } else { 
                    this.loadTalentsdemand1();
                }
                this.titleService.setTitle('剧组管理 - ' + this.data['teamName']);
            } else {
                this.showWarnViaToast('获取剧组信息失败', data.message);
            }
        });
        this.transformIntroduce();
    }

    loadTalentsdemand1() {
        fetch(ApiService.getApiUrl() + '/api/team/talentsdemand_Team?teamId=' + this.teamId, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.talentsdemand1 = data.data;
                this.originalTalentsdemand1 = data.data;
            }
        });
    }

    transformIntroduce() {
        this.ViewTeamIntroduce = parseMarkdown(this.teamIntro);
    }

    onRepresentativesEditorCreated($event: Quill) {

    }

    onThisTeamHistoryEditorCreated($event: Quill) {

    }

    onThisTeamMediaEditorCreated($event: Quill) {

    }
}