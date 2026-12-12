import type { Shot } from '../../service/storyboard.service';

const labels = {
    ShotNumber: '镜号',
    CameraMotion: '镜头运动',
    Shots: '镜头景别',
    LengthOfTime: '时长',
    Music: '音乐音响',
    DescriptionOfTheShots: '画面内容描述',
    HumanAudio: '人声',
    VideoUrl: '视频或图片地址'
};
type Field = keyof typeof labels;
const fields = Object.keys(labels) as Field[];

// Inputs emit text even when the original shot number was a number.
function sameValue(field: Field, left: unknown, right: unknown) {
    if (left == null || right == null) return left === right;
    if (field === 'ShotNumber' && /^[+-]?[0-9]+$/.test(String(left).trim()) && /^[+-]?[0-9]+$/.test(String(right).trim())) {
        return BigInt(String(left)) === BigInt(String(right));
    }
    return String(left) === String(right);
}

export function reconcileShot(base: Shot, local: Shot, latest: Shot, keepLocal = true) {
    const merged = { ...latest };
    const conflicts: { label: string; remote: string }[] = [];
    let changed = false;
    for (const key of fields) {
        const remoteChanged = !sameValue(key, latest[key], base[key]);
        if (remoteChanged) changed = true;
        if (sameValue(key, local[key], base[key])) continue;
        if (remoteChanged && !sameValue(key, latest[key], local[key])) {
            conflicts.push({ label: labels[key], remote: String(latest[key] ?? '') });
            if (!keepLocal) continue;
        }
        if (key === 'ShotNumber') merged.ShotNumber = local.ShotNumber;
        else merged[key] = local[key];
    }
    return { merged, conflicts, changed };
}

export function shotText(shot: Shot) {
    return fields.map(key => labels[key] + '：' + (shot[key] ?? '')).join('\n');
}

export function anchorOptions(shots: Shot[], exclude?: string) {
    return [
        { precursor: '-1', ShotNumber: '置于开头', DescriptionOfTheShots: '' },
        ...shots.filter(shot => shot.StoryboardNodeId !== exclude).map(shot => ({
            precursor: shot.StoryboardNodeId, ShotNumber: String(shot.ShotNumber),
            DescriptionOfTheShots: shot.DescriptionOfTheShots
        }))
    ];
}

export function visibleShots(shots: Shot[], query: string, first: number, pageSize: number) {
    const rows = query ? shots.filter(shot => shot.DescriptionOfTheShots?.includes(query)
        || String(shot.ShotNumber ?? '').includes(query)) : shots;
    const lastPage = Math.floor(Math.max(0, rows.length - 1) / pageSize) * pageSize;
    return { rows, first: Math.min(first, lastPage) };
}
