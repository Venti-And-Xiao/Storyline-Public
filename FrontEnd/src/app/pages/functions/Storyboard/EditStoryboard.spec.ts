import type { ChangeDetectorRef } from '@angular/core';
import type { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EditStoryboard } from './EditStoryboard';

const shot = { StoryboardNodeId: 'a', ShotNumber: 1, Music: '原声', Shots: '中景', precursor: '-1' };
const board = { status: 'success', editorUser: '7', canEdit: true, revision: 'r1', data: [shot] };
const response = (data: unknown) => ({ ok: true, json: async () => data });

describe('分镜同步', () => {
    let editor: EditStoryboard;

    async function open() {
        vi.useFakeTimers();
        const fetch = vi.fn().mockResolvedValueOnce(response(board));
        vi.stubGlobal('fetch', fetch);
        const route = { queryParams: of({ id: '8', type: 'team' }) } as unknown as ActivatedRoute;
        editor = new EditStoryboard({ markForCheck: vi.fn() } as unknown as ChangeDetectorRef, route, new MessageService());
        editor.ngOnInit();
        await vi.advanceTimersByTimeAsync(0);
        return fetch;
    }

    afterEach(() => {
        editor.ngOnDestroy();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('提交冲突时保留草稿，不自动覆盖，用户核对后再用最新基线提交', async () => {
        const fetch = await open();
        const latest = { ...shot, Music: '小提琴', Shots: '远景' };
        editor.openEdit(editor.shots[0]);
        editor.draft.Music = '钢琴';
        fetch.mockResolvedValueOnce(response({ status: 'failed', code: 'conflict', revision: 'r2', data: [latest] }));
        editor.saveDraft();
        await vi.advanceTimersByTimeAsync(0);
        expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({ revision: 'r1', base: shot });
        expect(editor.draftMode).toBe('edit');
        expect(editor.draft.Music).toBe('钢琴');
        expect(editor.conflicts[0].remote).toBe('小提琴');
        editor.resolveEdit(true);
        expect(fetch).toHaveBeenCalledTimes(2);
        const merged = { ...latest, Music: '钢琴' };
        fetch.mockResolvedValueOnce(response({ status: 'success', revision: 'r3', data: [merged] }));
        editor.saveDraft();
        await vi.advanceTimersByTimeAsync(0);
        expect(JSON.parse(fetch.mock.calls[2][1].body)).toMatchObject({ revision: 'r2', base: latest, ...merged });
        expect(editor.draftMode).toBeUndefined();
    });

    it('远端删除时可以将草稿转为新镜头，原 ID 不会被复用', async () => {
        const fetch = await open();
        editor.openEdit(editor.shots[0]);
        editor.draft.Music = '本地输入';
        fetch.mockResolvedValueOnce(response({ ...board, revision: 'r2', data: [] }));
        editor.live.refresh();
        await vi.advanceTimersByTimeAsync(250);
        expect(editor.editMissing).toBe(true);
        editor.restoreAsNew();
        expect(editor.draftMode).toBe('add');
        expect(editor.draft.StoryboardNodeId).toBeUndefined();
        expect(editor.draft.Music).toBe('本地输入');
        expect(editor.insertAnchor.precursor).toBe('-1');
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('拖动期间延迟同步，权限撤销后不再发送写入', async () => {
        const fetch = await open();
        editor.dragging = true;
        fetch.mockResolvedValueOnce(response({ status: 'failed', code: 'forbidden' }));
        editor.live.refresh();
        await vi.advanceTimersByTimeAsync(500);
        expect(fetch).toHaveBeenCalledTimes(1);
        editor.endDrag();
        await vi.advanceTimersByTimeAsync(250);
        expect(editor.revoked).toBe(true);
        expect(editor.canEdit).toBe(false);
        editor.deleteSelected();
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
