import { describe, it, expect } from 'vitest';
import { moveAfter } from './shot-order';

describe('分镜排序', () => {
    const shots = Array.from({ length: 15 }, (_, i) => ({ StoryboardNodeId: String(i + 1) }));

    it('首行、上下移动和跨页使用原始顺序中的前驱', () => {
        expect(moveAfter(shots, shots[1], -1)).toBe('-1');
        expect(moveAfter(shots, shots[1], 2)).toBe('4');
        expect(moveAfter(shots, shots[12], -2)).toBe('10');
        expect(moveAfter(shots, shots[9], 1)).toBe('11');
        expect(shots[1].StoryboardNodeId).toBe('2');
    });

    it('忽略原位释放、过期项和越界移动', () => {
        expect(moveAfter(shots, shots[0], 0)).toBeNull();
        expect(moveAfter(shots, { StoryboardNodeId: 'old' }, 1)).toBeNull();
        expect(moveAfter(shots, shots[0], -1)).toBeNull();
        expect(moveAfter(shots, shots[14], 1)).toBeNull();
    });
});
