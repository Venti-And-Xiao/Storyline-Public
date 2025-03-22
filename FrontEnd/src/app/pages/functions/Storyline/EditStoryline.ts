import { AfterViewInit, Component, HostListener, OnInit } from '@angular/core';
import { Cell, Graph, Shape } from '@antv/x6';
import { Transform } from '@antv/x6-plugin-transform';
import { Selection } from '@antv/x6-plugin-selection';
import { History } from '@antv/x6-plugin-history';
import { Clipboard } from '@antv/x6-plugin-clipboard';
import { Keyboard } from '@antv/x6-plugin-keyboard';
import { Snapline } from '@antv/x6-plugin-snapline';
import { Stencil } from '@antv/x6-plugin-stencil';
import insertCss from 'insert-css';
import { MessageServiceForComponent } from '../../service/sendMessage';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ActivatedRoute } from '@angular/router';
import { Scroller } from '@antv/x6-plugin-scroller';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { Button, ButtonDirective } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { Export } from '@antv/x6-plugin-export';
import { InputText } from 'primeng/inputtext';
import { InputTextarea } from 'primeng/inputtextarea';
import { Storyline } from '../../service/Storyline.service';
import { ApiService } from '../../../layout/service/api.service';

@Component({
    selector: 'app-edit-storyline',
    standalone: true,
    imports: [
        ToastModule,
        Dialog,
        Select,
        ButtonDirective,
        FormsModule,
        Button,
        InputText,
        InputTextarea
    ],
    template: `
        <p-toast />

        <p-dialog header="确定" [(visible)]="showDeleteWindow" [responsive]="true"
                  [style]="{ width: '350px' }" [modal]="true">
            <div class="flex items-center justify-center">
                <i class="pi pi-exclamation-triangle mr-4" style="font-size: 2rem"> </i>
                <span>是否确定删除故事线？</span>
            </div>
            <ng-template #footer>
                <p-button label="取消" icon="pi pi-times" (click)="closeConfirmation()" text severity="secondary" />
                <p-button label="确定" icon="pi pi-check" (click)="deleteStoryline()" severity="danger" outlined
                          autofocus />
            </ng-template>
        </p-dialog>

        <p-dialog header="帮助" [(visible)]="showHelpWindow" [responsive]="true"
                  [style]="{ width: '42%' }" [modal]="true">
            <div class="text-lg">快捷键</div>
            <div style="height: 10px"></div>
            <div class="grid grid-cols-2 gap-2" style="margin-left: 10px">
                <span class="text-base">复制（图内节点）：Ctrl + Shift + C</span>
                <span class="text-base">复制（外部文字）：Ctrl + C</span>
                <span class="text-base">剪切（图内节点）：Ctrl + Shift + X</span>
                <span class="text-base">剪切（外部文字）：Ctrl + X</span>
                <span class="text-base">粘贴（图内节点）：Ctrl + Shift + V</span>
                <span class="text-base">粘贴（外部文字）：Ctrl + V</span>
                <span class="text-base">撤销：Ctrl + Z</span>
                <span class="text-base">重做：Ctrl + Shift + Z 或 Ctrl + Y</span>
                <span class="text-base">全选：Ctrl + A</span>
                <span class="text-base">删除：Delete 或 Backspace</span>
                <span class="text-base">放大：Ctrl + 1 或 Ctrl + 中间滚轮上滑</span>
                <span class="text-base">缩小：Ctrl + 2 或 Ctrl + 中间滚轮下滑</span>
                <span class="text-base">保存：Ctrl + Alt + S</span>
                <span class="text-base">移动画布：Ctrl + 鼠标左键</span>
                <span class="text-base">框选：鼠标左键拖拽</span>
            </div>
            <div style="height: 10px"></div>
        </p-dialog>

        <p-dialog header="故事线信息" [(visible)]="showStorylineInfoWindow" modal="modal" [responsive]="true"
                  [style]="{width: '38rem', height: '50%'}" [class]="['info-dialog']">
            <div class="flex gap-4 flex-col">
                <div class="flex flex-col gap-4">
                    <span>故事线名称（必填）</span>
                    <input pInputText type="text" [(ngModel)]="storyline.StorylineName" placeholder="故事线名称"
                           style="width: 32rem;">
                    <span>故事线描述（必填）</span>
                    <textarea pInputTextarea type="text" [(ngModel)]="storyline.StorylineDescription" placeholder=""
                              style="height: 10rem; width: 32rem;"></textarea>
                    <span>封面图片url</span>
                    <input pInputText type="text" [(ngModel)]="storyline.coverUrl" placeholder="封面图片url"
                           style="width: 32rem;">
                    <span>是否完成</span>
                    <p-select [(ngModel)]="tempIsStorylineFinished" [options]="finishedOptions"
                              optionLabel="status"
                              placeholder="{{ storyline.isStorylineFinished? '是': '否' }}"
                              [style]="{width: '32rem'}" />
                    <span>是否公开</span>
                    <p-select [(ngModel)]="tempIsStorylinePublic" [options]="publicOptions"
                              optionLabel="status"
                              placeholder="{{ storyline.isStorylinePublic? '是': '否' }}" [style]="{width: '32rem'}" />
                    <div class="flex gap-4">
                        <p-button label="保存" icon="pi pi-check" (click)="saveStorylineInfo()"></p-button>
                    </div>
                </div>
            </div>
        </p-dialog>

        <p-dialog header="导出故事线" [(visible)]="showExportWindow" modal="modal" [responsive]="true"
                  [style]="{width: '25em', height: '16em'}">
            <div class="flex gap-4">
                <p-select [options]="exportOptions" [(ngModel)]="selectedExportOption" class="w-full h-10"></p-select>
                <div class="flex gap-4 w-1/3">
                    <button class="w-full h-10" pButton label="导出" icon="pi pi-check" (click)="download()"></button>
                </div>
            </div>
        </p-dialog>

        <div class="card flex gap-4" style="width: 100%; height: 100%;">
            <div id="container">
                <div id="graph-container"></div>
                <div id="stencil"></div>
            </div>
        </div>
    `,
    providers: [MessageService]
})
export class EditStoryline implements OnInit, AfterViewInit {
    private message: string;
    showStorylineInfoWindow: boolean = false;
    dataNeedSave: { cells: Cell.Properties[] } = { cells: [] };
    private storylineId: any;
    private type: any;
    showExportWindow = false;
    exportOptions = ['SVG', 'PNG', 'JPEG'];
    selectedExportOption = 'SVG';
    storylineName: string;
    showDeleteWindow: boolean = false;
    showHelpWindow: boolean = false;
    tempIsStorylinePublic: { status: string; value: number; } = { status: '', value: 0 };
    tempIsStorylineFinished: { status: string; value: number; } = { status: '', value: 0 };
    finishedOptions = [{ isStorylineFinished: '是' }, { isStorylineFinished: '否' }];
    publicOptions = [{ isStorylinePublic: '是' }, { isStorylinePublic: '否' }];

    storyline: Storyline = {
        StorylineName: '',
        StorylineDescription: '',
        coverUrl: '',
        isStorylineFinished: '',
        isStorylinePublic: '',
        isStorylineInTrashBin: '',
        StorylineType: '',
        StorylineId: ''
    };
    reference: any;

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

    graph: Graph;

    saveData(graph: Graph, needShowToast = true) {
        this.dataNeedSave = graph.toJSON();
        let data = JSON.stringify(this.dataNeedSave);
        console.log(data);
        fetch(ApiService.getApiUrl() + '/api/storyline/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify({
                StorylineId: this.storylineId,
                StorylineType: this.type,
                data: data
            })
        }).then(response => response.json()).then(data => {
            if (data.status === 'success' && needShowToast) {
                this.showSuccessViaToast('成功', '保存成功');
            } else if (data.status === 'fail') {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('失败', error);
        });
    }

    loadStorylineInfo() {
        fetch(ApiService.getApiUrl() + '/api/storyline/get/info?StorylineId=' + this.storylineId + '&StorylineType=' + this.type, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storyline = data.data;
            } else {
                this.showErrorViaToast('获取故事线信息失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('获取故事线信息失败', error);
        });
    }

    goBack() {
        window.location.href = this.reference;
    }

    ngOnInit() {
        this.route.queryParams.subscribe(params => {
            this.storylineId = params['storylineId'];
            this.type = params['type'];         // 个人故事线或者团队故事线
            this.reference = params['reference']; // 从哪个页面跳转过来的
        });
        this.loadStorylineInfo();
        this.messageService.currentMessage.subscribe(message => {
            this.message = message;
            if (this.message === 'Export Storyline') {
                this.showExportWindow = true;
            } else if (this.message === 'Save Storyline') {
                this.saveData(graph);
            } else if (this.message === 'Delete Storyline') {
                this.showDeleteWindow = true;
            } else if (this.message === 'Show Storyline Info') {
                this.showStorylineInfoWindow = true;
            } else if (this.message === 'hide menu') {
                document.getElementById('container').style.width = window.innerWidth - 20 * 8 + 'px';
                document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
            } else if (this.message === 'show menu') {
                if (window.innerWidth > 1139) {
                    document.getElementById('container').style.width = window.innerWidth - document.getElementById('stencil')!.offsetWidth - 20 * 16 + 'px';
                    document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
                }
            } else if (this.message === 'back to storyline list') {
                this.goBack();
            } else if (this.message === 'Help') {
                this.showHelpWindow = true;
            }
        });
        const graph = new Graph({
            container: document.getElementById('graph-container'),
            grid: true,
            autoResize: true,
            width: 800,
            height: 600,
            mousewheel: {
                enabled: true,
                zoomAtMousePosition: true,
                modifiers: 'ctrl',
                minScale: 0.5,
                maxScale: 3
            },
            connecting: {
                router: 'manhattan',
                connector: {
                    name: 'rounded',
                    args: { radius: 8 }
                },
                anchor: 'center',
                connectionPoint: 'anchor',
                allowBlank: false,
                snap: { radius: 20 },
                createEdge() {
                    return new Shape.Edge({
                        attrs: {
                            line: {
                                stroke: '#A2B1C3',
                                strokeWidth: 2,
                                targetMarker: {
                                    name: 'block',
                                    width: 12,
                                    height: 8
                                }
                            }
                        },
                        zIndex: 0
                    });
                },
                validateConnection({ targetMagnet }) {
                    return !!targetMagnet;
                }
            },
            highlighting: {
                magnetAdsorbed: {
                    name: 'stroke',
                    args: { attrs: { fill: '#5F95FF', stroke: '#5F95FF' } }
                }
            }
        });

        // 插件配置
        //- 通过 `.use()` 方法注册了多个插件，包括 `Transform`（支持调整大小、旋转）、`Selection`（选择功能）、`Snapline`（自动对齐线）、`Keyboard`（键盘支持）等。

        graph
            .use(new Transform({ resizing: true, rotating: true }))
            .use(new Selection({
                enabled: true,
                multiple: true,
                rubberband: true,
                movable: true,
                showNodeSelectionBox: true
            }))
            .use(new Snapline())
            .use(new Keyboard())
            .use(new Clipboard())
            .use(new History()).use(new Scroller({
            pannable: true,
            modifiers: ['ctrl', 'meta']
        })).use(new Export());

        // 初始化 stencil
        //- `Stencil` 是用于提供左侧工具栏的组件，用户可以从工具栏中拖拽图形到画布中。支持基本图形和系统设计图的两类分组
        const stencil = new Stencil({
            title: '故事线',
            target: graph,
            stencilGraphWidth: 200,
            stencilGraphHeight: 400,
            collapsable: true,
            groups: [
                { title: '基础组件', name: 'group1' }
            ],
            layoutOptions: { columns: 2, columnWidth: 80, rowHeight: 55 }
        });

        document.getElementById('stencil')?.appendChild(stencil.container);
        // #region 快捷键与事件
        graph.bindKey(['meta+shift+c', 'ctrl+shift+c'], () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.copy(cells);
            }
            return false;
        });
        graph.bindKey(['meta+shift+x', 'ctrl+shift+x'], () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.cut(cells);
            }
            return false;
        });
        graph.bindKey(['meta+shift+v', 'ctrl+shift+v'], () => {
            if (!graph.isClipboardEmpty()) {
                const cells = graph.paste({ offset: 32 });
                graph.cleanSelection();
                graph.select(cells);
            }
            return false;
        });

        // 撤销和重做
        graph.bindKey(['meta+z', 'ctrl+z'], () => {
            if (graph.canUndo()) {
                graph.undo();
            }
            return false;
        });
        graph.bindKey(['meta+shift+z', 'ctrl+shift+z', 'ctrl+y'], () => {
            if (graph.canRedo()) {
                graph.redo();
            }
            return false;
        });

        // 全选
        graph.bindKey(['meta+a', 'ctrl+a'], () => {
            const nodes = graph.getNodes();
            if (nodes) {
                graph.select(nodes);
            } else {
                graph.cleanSelection();
            }
        });

        // 删除
        graph.bindKey(['delete', 'backspace'], () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.removeCells(cells);
            }
        });

        // 放大和缩小
        graph.bindKey(['ctrl+1', 'meta+1'], () => {
            const zoom = graph.zoom();
            if (zoom < 1.5) {
                graph.zoom(0.1);
            }
        });
        graph.bindKey(['ctrl+2', 'meta+2'], () => {
            const zoom = graph.zoom();
            if (zoom > 0.5) {
                graph.zoom(-0.1);
            }
        });

        // 保存
        graph.bindKey(['ctrl+alt+s', 'meta+s'], () => {
            this.showInfoViaToast('提示', '正在保存');
            this.saveData(graph);
        });

        // 控制连接桩显示/隐藏
        const showPorts = (ports: NodeListOf<SVGElement>, show: boolean) => {
            for (let i = 0, len = ports.length; i < len; i += 1) {
                ports[i].style.visibility = show ? 'visible' : 'hidden';
            }
        };
        graph.on('cell:mouseenter', ({ cell }) => {
            if (cell.isNode()) {
                const container = document.getElementById('graph-container')!;
                const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>;
                showPorts(ports, true);
            } else {
                cell.addTools(['vertices', 'segments', 'button-remove']);
            }
        });
        graph.on('node:mouseleave', ({ cell }) => {
            if (cell.isNode()) {
                const container = document.getElementById('graph-container')!;
                const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>;
                showPorts(ports, false);
            } else {
                // @ts-ignore
                cell.removeTools(['vertices', 'segments', 'button-remove']);
            }
        });
        // 注册自定义节点
        //- 通过 `Graph.registerNode` 注册了不同形状（矩形、圆形、多边形等）的自定义节点，并且定义了连接桩的位置和样式。
        const ports = {
            groups: {
                top: {
                    position: 'top',
                    attrs: {
                        circle: {
                            r: 4,
                            magnet: true,
                            stroke: '#5F95FF',
                            strokeWidth: 1,
                            fill: '#fff',
                            style: { visibility: 'hidden' }
                        }
                    }
                },
                right: {
                    position: 'right',
                    attrs: {
                        circle: {
                            r: 4,
                            magnet: true,
                            stroke: '#5F95FF',
                            strokeWidth: 1,
                            fill: '#fff',
                            style: { visibility: 'hidden' }
                        }
                    }
                },
                bottom: {
                    position: 'bottom',
                    attrs: {
                        circle: {
                            r: 4,
                            magnet: true,
                            stroke: '#5F95FF',
                            strokeWidth: 1,
                            fill: '#fff',
                            style: { visibility: 'hidden' }
                        }
                    }
                },
                left: {
                    position: 'left',
                    attrs: {
                        circle: {
                            r: 4,
                            magnet: true,
                            stroke: '#5F95FF',
                            strokeWidth: 1,
                            fill: '#fff',
                            style: { visibility: 'hidden' }
                        }
                    }
                }
            },
            items: [{ group: 'top' }, { group: 'right' }, { group: 'bottom' }, { group: 'left' }]
        };

        try {
            // 注册不同形状的自定义节点
            Graph.registerNode('custom-rect', {
                inherit: 'rect',
                width: 66,
                height: 36,
                attrs: {
                    body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                    text: { fontSize: 14, fill: '#262626' }
                },
                ports: { ...ports },
                //支持文字编辑
                tools: [
                    {
                        name: 'node-editor',
                        args: {
                            attrs: {
                                backgroundColor: '#EFF4FF'
                            }
                        }
                    }
                ]
            });
        } catch (e) {
            console.log(e);
            window.location.reload();
        }

        try {
            Graph.registerNode('custom-polygon', {
                inherit: 'polygon',
                width: 70,
                height: 60,
                attrs: {
                    body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                    text: { fontSize: 14, fill: '#262626' }
                },
                ports: { ...ports },
                //支持文字编辑
                tools: [
                    {
                        name: 'node-editor',
                        args: {
                            attrs: {
                                backgroundColor: '#EFF4FF'
                            }
                        }
                    }
                ]
            });
        } catch (e) {
            console.log(e);
            window.location.reload();
        }

        try {
            Graph.registerNode('custom-circle', {
                inherit: 'circle',
                width: 50,
                height: 50,
                attrs: {
                    body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                    text: { fontSize: 14, fill: '#262626' }
                },
                ports: { ...ports },
                //支持文字编辑
                tools: [
                    {
                        name: 'node-editor',
                        args: {
                            attrs: {
                                backgroundColor: '#EFF4FF'
                            }
                        }
                    }
                ]
            });
        } catch (e) {
            console.log(e);
            window.location.reload();
        }

        // 加载图形节点到 stencil
        const r1 = graph.createNode({
            shape: 'custom-rect',
            label: '开始',
            attrs: { body: { rx: 20, ry: 26 } }
        });
        const r2 = graph.createNode({
            shape: 'custom-polygon',
            label: '关键点',
            attrs: { body: { refPoints: '0,10 10,0 20,10 10,20' } }
        });
        const r3 = graph.createNode({
            shape: 'custom-rect',
            label: '故事节点',
            attrs: { body: { rx: 6, ry: 6 } }
        });
        const r4 = graph.createNode({
            shape: 'custom-rect',
            label: '结束',
            attrs: { body: { rx: 20, ry: 25 } }
        });

        stencil.load([r1, r2, r3, r4], 'group1');
        // 添加 CSS 样式
        //- 使用 `insertCss()` 动态添加了样式，使得画布、工具栏以及选择框等元素的样式更加统一。
        insertCss(`
            #container {
              display: flex;
              border: 1px solid #dfe3e8;
            }
            #stencil {
              width: 200px;
              height: 100%;
              position: relative;
              border-right: 1px solid #dfe3e8;
            }
            #graph-container {
              width: calc(100% - 180px);
              height: 100%;
            }
            .x6-widget-stencil, .x6-widget-stencil-title, .x6-widget-stencil-group-title {
              background-color: #fff !important;
            }
            .x6-widget-transform, .x6-widget-selection-box, .x6-widget-selection-inner {
              border: 1px solid #239edd;
            }
        `);

        if (window.innerWidth > 1139) {
            document.getElementById('container').style.width = window.innerWidth - document.getElementById('stencil')!.offsetWidth - 20 * 16 + 'px';
            document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
        } else {
            document.getElementById('container').style.width = window.innerWidth - 20 * 8 + 'px';
            document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
        }

        // 加载数据
        fetch(ApiService.getApiUrl() + '/api/storyline/load?StorylineId=' + this.storylineId + '&StorylineType=' + this.type, {
            method: 'GET',
            headers: {
                'Cookies': document.cookie
            }
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.storylineName = data.StorylineName + '- 故事线';
                if (data.data !== null) {
                    graph.fromJSON(JSON.parse(data.data));
                } else {
                    graph.fromJSON({ cells: [] });
                }
            } else {
                this.showErrorViaToast('失败', data.message);
            }
        }).catch((error) => {
            this.showErrorViaToast('失败', error);
        });

        this.graph = graph;
        graph.centerContent(); // 居中显示

        // 定时保存（三十秒一次）
        setInterval(() => {
            this.saveData(graph, false);
            console.log('自动保存');
        }, 30000);
    }

    download() {
        switch (this.selectedExportOption) {
            case 'SVG':
                this.graph.exportSVG(this.storylineName + '.svg');
                break;
            case 'PNG':
                this.graph.exportPNG(this.storylineName + '.png', {
                    width: 1920,
                    height: 1080,
                    quality: 0.8
                });
                break;
            case 'JPEG':
                this.graph.exportJPEG(this.storylineName + '.jpeg', {
                    width: 1920,
                    height: 1080,
                    quality: 0.8
                });
                break;
        }
    }

    deleteStoryline() {
        fetch(ApiService.getApiUrl() + '/api/storyline/delete?StorylineId=' + this.storylineId + '&StorylineType=' + this.storyline.StorylineType, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify(this.storyline)
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showSuccessViaToast('删除成功', '故事线删除成功');
                window.location.href = this.reference;
            } else {
                this.showErrorViaToast('删除失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('删除失败', error);
        });
    }

    saveStorylineInfo() {
        if (this.storyline.StorylineName === '') {
            this.showErrorViaToast('保存失败', '故事线名称不能为空');
            return;
        }
        if (this.storyline.isStorylineFinished === '{ isStorylineFinished: \'是\' }') {
            this.storyline.isStorylineFinished = 1;
        } else {
            this.storyline.isStorylineFinished = 0;
        }
        if (this.storyline.isStorylinePublic === '{ isStorylinePublic: \'是\' }') {
            this.storyline.isStorylinePublic = 1;
        } else {
            this.storyline.isStorylinePublic = 0;
        }
        if (this.storyline.isStorylineInTrashBin === '{ isStorylineInTrashBin: \'是\' }') {
            this.storyline.isStorylineInTrashBin = 1;
        } else {
            this.storyline.isStorylineInTrashBin = 0;
        }
        fetch(ApiService.getApiUrl() + '/api/storyline/save/info', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookies': document.cookie
            },
            body: JSON.stringify(this.storyline)
        }).then(response => response.json()).then(data => {
            if (data.status === 'success') {
                this.showStorylineInfoWindow = false;
                this.showSuccessViaToast('保存成功', '故事线信息保存成功');
            } else {
                this.showErrorViaToast('保存失败', data.message);
            }
        }).catch(error => {
            this.showErrorViaToast('保存失败', error);
        });
    }

    closeConfirmation() {
        this.showDeleteWindow = false;
    }

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        if (window.innerWidth > 1139) {
            document.getElementById('container').style.width = window.innerWidth - document.getElementById('stencil')!.offsetWidth - 20 * 16 + 'px';
            document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
        } else {
            document.getElementById('container').style.width = window.innerWidth - 20 * 8 + 'px';
            document.getElementById('container').style.height = window.innerHeight - 20 * 8 + 'px';
        }
    }

    ngAfterViewInit() {
        const graphContainerElement = document.querySelector('.x6-graph-scroller .x6-graph-scroller-pannable');
        console.log(graphContainerElement);
        // graphContainerElement!.style.width = document.getElementById('container')!.offsetWidth - document.getElementById('stencil')!.offsetWidth + 'px';
        // graphContainerElement!.style.height = document.getElementById('container')!.offsetHeight + 'px';
    }

    deleteTheStoryboard() {

    }

}
