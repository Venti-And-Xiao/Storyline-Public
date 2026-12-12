import { describe, expect, it } from 'vitest';
import { anchorOptions, reconcileShot, visibleShots } from './shot-draft';

describe('分镜协作草稿', () => {
    const base = { StoryboardNodeId: 'a', ShotNumber: '2', Music: '原声', Shots: '中景', precursor: 'b' };

    it('选择保留本地修改时只合并改过的字段，保留远端改动和顺序', () => {
        const local = { ...base, Music: '钢琴' };
        const latest = { ...base, Music: '小提琴', Shots: '远景', precursor: 'c' };
        const { merged, conflicts } = reconcileShot(base, local, latest);
        expect(conflicts).toEqual([{ label: '音乐音响', remote: '小提琴' }]);
        expect(merged).toEqual({ ...latest, Music: '钢琴' });
        expect(local.Shots).toBe('中景');
        expect(latest.Music).toBe('小提琴');
    });

    it('采用对方的冲突字段时保留自己在其他字段的输入', () => {
        const local = { ...base, Music: '钢琴', HumanAudio: '离开这里' };
        const latest = { ...base, Music: '大提琴', Shots: '远景' };
        expect(reconcileShot(base, local, latest, false).merged).toEqual({ ...latest, HumanAudio: '离开这里' });
    });

    it('不同字段和一致的修改均不算冲突，支持清空已有内容', () => {
        const local = { ...base, Music: '', HumanAudio: '对白' };
        const latest = { ...base, HumanAudio: '对白', Shots: '全景' };
        const change = reconcileShot(base, local, latest);
        expect(change.conflicts).toEqual([]);
        expect(change.merged).toEqual({ ...latest, Music: '' });
    });

    it('依据节点 ID 而非镜号保留插入位置，排除已删除和正在移动的镜头', () => {
        const sameNumber = { ...base, StoryboardNodeId: 'x' };
        const options = anchorOptions([base, sameNumber], 'a');
        expect(options.map(option => option.precursor)).toEqual(['-1', 'x']);
        expect(options.find(option => option.precursor === 'b')).toBeUndefined();
    });

    it('刷新保留筛选项和当前页，末页消失时仅回退一页', () => {
        const shots = Array.from({ length: 44 }, (_, i) => ({ ShotNumber: String(i), DescriptionOfTheShots: '室内' }));
        shots[0].DescriptionOfTheShots = '室外';
        expect(visibleShots(shots, '室内', 40, 20).first).toBe(40);
        const filtered = visibleShots(shots.slice(0, 41), '室内', 40, 20);
        expect(filtered.rows).toHaveLength(40);
        expect(filtered.first).toBe(20);
        expect(visibleShots(shots, '无人', 20, 20)).toEqual({ rows: [], first: 0 });
    });
});
