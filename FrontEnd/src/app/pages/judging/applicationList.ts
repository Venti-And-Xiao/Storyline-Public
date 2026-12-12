import { MessageService } from 'primeng/api';
import { ApiService } from '../../layout/service/api.service';

interface Application {
    name?: string;
    realname?: string;
    teamname?: string;
    theCreatorsOfTeam?: string;
}

export class ApplicationList {
    readonly options = [
        { label: '未处理', value: 'untreated' },
        { label: '已处理', value: 'treated' },
        { label: '全部', value: 'all' }
    ];
    selected = 'untreated';
    results: Application[] = [];
    private items: Application[] = [];
    private query = '';
    private active?: AbortController;

    constructor(private endpoint: string, private messages: MessageService) {}

    cancel() {
        this.active?.abort();
    }

    async load() {
        this.cancel();
        const controller = new AbortController();
        this.active = controller;
        this.items = [];
        this.results = [];
        try {
            const response = await fetch(ApiService.getApiUrl() + this.endpoint + '?type=' + this.selected, {
                headers: { 'Cookies': document.cookie },
                credentials: 'include',
                signal: controller.signal
            });
            const data = await response.json();
            if (controller.signal.aborted) return;
            if (!response.ok || data.status !== 'success' || !Array.isArray(data.data)) {
                this.messages.add({ severity: 'error', summary: '加载失败', detail: data.message || '请重试' });
                return;
            }
            this.items = data.data;
            this.filter(this.query);
        } catch {
            if (!controller.signal.aborted) {
                this.messages.add({ severity: 'error', summary: '加载失败', detail: '请稍后重试' });
            }
        }
    }

    filter(text: string) {
        this.query = text.trim().toLowerCase();
        this.results = this.query ? this.items.filter(item =>
            [item.name, item.realname, item.teamname, item.theCreatorsOfTeam].some(
                value => value?.toLowerCase().includes(this.query)
            )
        ) : this.items;
    }
}
