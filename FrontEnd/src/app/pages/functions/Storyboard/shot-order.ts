import type { Shot } from '../../service/storyboard.service';

// Offsets are relative to a page. Resolve the predecessor in the full sequence,
// accounting for the moving shot being removed before the server inserts it.
export function moveAfter(shots: readonly Shot[], shot: Shot, offset: number) {
    const from = shots.indexOf(shot);
    const to = from + offset;
    if (from < 0 || !offset || to < 0 || to >= shots.length) return null;
    if (to === 0) return '-1';
    return shots[to < from ? to - 1 : to].StoryboardNodeId;
}
