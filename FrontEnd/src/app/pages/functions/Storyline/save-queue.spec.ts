import { afterEach, describe, expect, it, vi } from 'vitest';
import { SaveQueue } from './save-queue';

describe('故事线保存', () => {
    afterEach(() => vi.useRealTimers());

    it('空闲时不写入，连续操作只保存最后的画布', async () => {
        vi.useFakeTimers();
        const write = vi.fn(async () => {});
        const queue = new SaveQueue(write, () => false);
        await queue.flush();
        queue.changed();
        await vi.advanceTimersByTimeAsync(1000);
        queue.changed();
        await vi.advanceTimersByTimeAsync(1200);
        expect(write).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(300);
        expect(write).toHaveBeenCalledTimes(1);
        expect(queue.dirty).toBe(false);
    });

    it('等待上一次保存，离开前将等待期间的新改动一起保存', async () => {
        let release: () => void;
        const write = vi.fn(async () => {}).mockImplementationOnce(() => new Promise<void>(resolve => release = resolve));
        const queue = new SaveQueue(write, () => false);
        queue.changed();
        const first = queue.flush();
        queue.changed();
        const last = queue.flush();
        expect(write).toHaveBeenCalledTimes(1);
        expect(queue.saving).toBe(true);
        release();
        expect(await first).toBe(true);
        expect(await last).toBe(true);
        expect(write).toHaveBeenCalledTimes(2);
        expect(queue.dirty).toBe(false);
    });

    it('失败保留未保存状态，允许重试', async () => {
        const write = vi.fn(async () => {}).mockRejectedValueOnce(new Error('网络异常'));
        const queue = new SaveQueue(write, () => false);
        queue.changed();
        expect(await queue.flush()).toBe(false);
        expect(queue.error).toBe('网络异常');
        expect(queue.dirty).toBe(true);
        expect(await queue.flush()).toBe(true);
        expect(queue.error).toBe('');
        expect(queue.dirty).toBe(false);
    });

    it('拖动过程中延迟写入，退出后停止定时器', async () => {
        vi.useFakeTimers();
        const write = vi.fn(async () => {});
        let dragging = true;
        const queue = new SaveQueue(write, () => dragging);
        queue.changed();
        await vi.advanceTimersByTimeAsync(1600);
        expect(write).not.toHaveBeenCalled();
        dragging = false;
        await vi.advanceTimersByTimeAsync(1600);
        queue.changed();
        queue.dispose();
        await vi.advanceTimersByTimeAsync(3000);
        expect(write).toHaveBeenCalledTimes(1);
    });
});
