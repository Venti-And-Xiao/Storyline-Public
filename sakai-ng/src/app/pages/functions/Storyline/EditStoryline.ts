import { Component, OnInit } from '@angular/core';
import { Graph, Shape } from '@antv/x6';
import { Transform } from '@antv/x6-plugin-transform';
import { Selection } from '@antv/x6-plugin-selection';
import { History } from '@antv/x6-plugin-history';
import { Clipboard } from '@antv/x6-plugin-clipboard';
import { Keyboard } from '@antv/x6-plugin-keyboard';
import { Snapline } from '@antv/x6-plugin-snapline';
import { Stencil } from '@antv/x6-plugin-stencil';
import insertCss from 'insert-css';

@Component({
    selector: 'app-edit-storyline',
    standalone: true,
    imports: [],
    template: `
        <div class="card flex gap-4" style="min-width: 400px; min-height: 600px;">
            <div id="container">
                <div id="graph-container" style="width: 32em; height: 32em;"></div>
                <div id="stencil"></div>
            </div>
        </div>
    `
})
export class EditStoryline implements OnInit {
    ngOnInit() {
        const graph = new Graph({
            container: document.getElementById('graph-container'),
            grid: true,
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
            .use(new Selection({ rubberband: true, showNodeSelectionBox: true }))
            .use(new Snapline())
            .use(new Keyboard())
            .use(new Clipboard())
            .use(new History());

        // 初始化 stencil
        //- `Stencil` 是用于提供左侧工具栏的组件，用户可以从工具栏中拖拽图形到画布中。支持基本图形和系统设计图的两类分组
        const stencil = new Stencil({
            title: '流程图',
            target: graph,
            stencilGraphWidth: 200,
            stencilGraphHeight: 180,
            collapsable: true,
            groups: [
                { title: '基础流程图', name: 'group1' },
                { title: '系统设计图', name: 'group2', graphHeight: 250, layoutOptions: { rowHeight: 70 } }
            ],
            layoutOptions: { columns: 2, columnWidth: 80, rowHeight: 55 }
        });

        document.getElementById('stencil')?.appendChild(stencil.container);
        // #region 快捷键与事件
        graph.bindKey(['meta+c', 'ctrl+c'], () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.copy(cells);
            }
            return false;
        });
        graph.bindKey(['meta+x', 'ctrl+x'], () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.cut(cells);
            }
            return false;
        });
        graph.bindKey(['meta+v', 'ctrl+v'], () => {
            if (!graph.isClipboardEmpty()) {
                const cells = graph.paste({ offset: 32 });
                graph.cleanSelection();
                graph.select(cells);
            }
            return false;
        });

        // undo redo
        graph.bindKey(['meta+z', 'ctrl+z'], () => {
            if (graph.canUndo()) {
                graph.undo();
            }
            return false;
        });
        graph.bindKey(['meta+shift+z', 'ctrl+shift+z'], () => {
            if (graph.canRedo()) {
                graph.redo();
            }
            return false;
        });

        // select all
        graph.bindKey(['meta+a', 'ctrl+a'], () => {
            const nodes = graph.getNodes();
            if (nodes) {
                graph.select(nodes);
            }
        });

        // delete
        graph.bindKey('backspace', () => {
            const cells = graph.getSelectedCells();
            if (cells.length) {
                graph.removeCells(cells);
            }
        });

        // zoom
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

        // 控制连接桩显示/隐藏
        const showPorts = (ports: NodeListOf<SVGElement>, show: boolean) => {
            for (let i = 0, len = ports.length; i < len; i += 1) {
                ports[i].style.visibility = show ? 'visible' : 'hidden';
            }
        };
        graph.on('node:mouseenter', () => {
            const container = document.getElementById('graph-container')!;
            const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>;
            showPorts(ports, true);
        });
        graph.on('node:mouseleave', () => {
            const container = document.getElementById('graph-container')!;
            const ports = container.querySelectorAll('.x6-port-body') as NodeListOf<SVGElement>;
            showPorts(ports, false);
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

        // 注册不同形状的自定义节点
        Graph.registerNode('custom-rect', {
            inherit: 'rect',
            width: 66,
            height: 36,
            attrs: {
                body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                text: { fontSize: 12, fill: '#262626' }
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

        Graph.registerNode('custom-polygon', {
            inherit: 'polygon',
            width: 66,
            height: 36,
            attrs: {
                body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                text: { fontSize: 12, fill: '#262626' }
            },
            ports: { ...ports, items: [{ group: 'top' }, { group: 'bottom' }] },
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

        Graph.registerNode('custom-circle', {
            inherit: 'circle',
            width: 45,
            height: 45,
            attrs: {
                body: { strokeWidth: 1, stroke: '#5F95FF', fill: '#EFF4FF' },
                text: { fontSize: 12, fill: '#262626' }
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

        // 加载图形节点到 stencil
        const r1 = graph.createNode({
            shape: 'custom-rect',
            label: '开始',
            attrs: { body: { rx: 20, ry: 26 } }
        });
        const r2 = graph.createNode({ shape: 'custom-rect', label: '过程' });
        const r3 = graph.createNode({
            shape: 'custom-rect',
            label: '可选过程',
            attrs: { body: { rx: 6, ry: 6 } }
        });
        const r4 = graph.createNode({
            shape: 'custom-polygon',
            label: '决策',
            attrs: { body: { refPoints: '0,10 10,0 20,10 10,20' } }
        });
        const r5 = graph.createNode({
            shape: 'custom-polygon',
            label: '数据',
            attrs: { body: { refPoints: '10,0 40,0 30,20 0,20' } }
        });
        const r6 = graph.createNode({ shape: 'custom-circle', label: '连接' });

        stencil.load([r1, r2, r3, r4, r5, r6], 'group1');
        //------------------------------------------文字编辑--------------------
        //   const source = graph.addNode({
        //     x: 180,
        //     y: 60,
        //     width: 100,
        //     height: 40,
        //     attrs: {
        //       body: {
        //         stroke: '#5F95FF',
        //         fill: '#EFF4FF',
        //         strokeWidth: 1
        //       }
        //     },
        //     tools: [
        //       {
        //         name: 'node-editor',
        //         args: {
        //           attrs: {
        //             backgroundColor: '#EFF4FF'
        //           }
        //         }
        //       }
        //     ]
        //   })

        //   const target = graph.addNode({
        //     x: 320,
        //     y: 250,
        //     width: 100,
        //     height: 40,
        //     attrs: {
        //       body: {
        //         stroke: '#5F95FF',
        //         fill: '#EFF4FF',
        //         strokeWidth: 1
        //       }
        //     },
        //     tools: [
        //       {
        //         name: 'node-editor',
        //         args: {
        //           attrs: {
        //             backgroundColor: '#EFF4FF'
        //           }
        //         }
        //       }
        //     ]
        //   })

        //   graph.addEdge({
        //     source,
        //     target,
        //     attrs: {
        //       line: {
        //         stroke: '#A2B1C3',
        //         strokeWidth: 2
        //       }
        //     },
        //     tools: [
        //       {
        //         name: 'edge-editor',
        //         args: {
        //           attrs: {
        //             backgroundColor: '#fff'
        //           }
        //         }
        //       }
        //     ]
        //   })
        //-------------------------------------------------------
        // 加载图像节点
        const imageShapes = [
            {
                label: 'Client',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/687b6cb9-4b97-42a6-96d0-34b3099133ac.svg'
            },
            {
                label: 'Http',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/dc1ced06-417d-466f-927b-b4a4d3265791.svg'
            },
            {
                label: 'Api',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/c55d7ae1-8d20-4585-bd8f-ca23653a4489.svg'
            },
            {
                label: 'Sql',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/6eb71764-18ed-4149-b868-53ad1542c405.svg'
            },
            {
                label: 'Clound',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/c36fe7cb-dc24-4854-aeb5-88d8dc36d52e.svg'
            },
            {
                label: 'Mq',
                image: 'https://gw.alipayobjects.com/zos/bmw-prod/2010ac9f-40e7-49d4-8c4a-4fcf2f83033b.svg'
            }
        ];

        const imageNodes = imageShapes.map((item) =>
            graph.createNode({})
        );
        //- `stencil.load()` 方法用于将自定义节点加载到 Stencil 中，用户可以从左侧拖拽这些节点到画布上。
        stencil.load(imageNodes, 'group2');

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
        document.getElementById('graph-container').style.minWidth = document.getElementById('stencil')!.offsetHeight + 300 + 'px';
        document.getElementById('graph-container').style.minHeight = document.getElementById('stencil')!.offsetHeight + 50 + 'px';
    }
}
