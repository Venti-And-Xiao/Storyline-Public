import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Subscription } from 'rxjs';
import { returnUrl } from '../../auth/session';
import { Shot, StoryboardApi } from '../../service/storyboard.service';
import { visibleShots } from './shot-draft';
import { isImage } from './shot-media';
import { StoryboardToolbar } from './storyboard-toolbar';

@Component({
    selector: 'app-view-storyboard',
    standalone: true,
    imports: [TableModule, Toast, StoryboardToolbar],
    templateUrl: './ViewStoryboard.html',
    styleUrl: './shot-media.css',
    providers: [MessageService]
})
export class ViewStoryboard implements OnInit, OnDestroy {
    board?: StoryboardApi;
    reference = '';
    canEdit = false;
    shots: Shot[] = [];
    first = 0;
    pageSize = 50;
    readonly isImage = isImage;
    private allShots: Shot[] = [];
    private search = '';
    private session?: AbortController;
    private routeChanges?: Subscription;

    constructor(private route: ActivatedRoute, private messages: MessageService, private cdr: ChangeDetectorRef) {}

    ngOnInit() {
        this.routeChanges = this.route.queryParams.subscribe(params => {
            this.reference = returnUrl(params['reference'] || '/dashboard/StoryboardList');
            if (this.board && this.board.id === params['id'] && this.board.type === params['type']) return;
            this.session?.abort();
            this.canEdit = false;
            this.allShots = [];
            this.filter('');
            this.board = StoryboardApi.fromRoute(params);
            if (!this.board) {
                this.error('分镜表参数无效');
                return;
            }
            this.session = new AbortController();
            void this.load(this.board, this.session.signal);
        });
    }

    ngOnDestroy() {
        this.session?.abort();
        this.routeChanges?.unsubscribe();
    }

    private async load(board: StoryboardApi, signal: AbortSignal) {
        try {
            const result = await board.shots(signal);
            if (signal.aborted) return;
            if (result.status !== 'success' || !Array.isArray(result.data)) {
                this.error(result.message || '无法加载分镜');
                return;
            }
            this.canEdit = result.canEdit === true;
            this.allShots = result.data;
            this.filter(this.search);
            this.cdr.markForCheck();
        } catch {
            if (!signal.aborted) this.error('请稍后再试');
        }
    }

    filter(query: string) {
        this.search = query.trim();
        this.first = 0;
        this.shots = visibleShots(this.allShots, this.search, this.first, this.pageSize).rows;
    }

    private error(detail: string) {
        this.messages.add({ severity: 'error', summary: '加载失败', detail });
    }
}
