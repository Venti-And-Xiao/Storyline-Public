import * as Y from 'yjs';
import type { Op } from 'quill/core';

// All editors upgrading the same HTML must share the *same operations*. Only
// the disposable seed uses a fixed client id. Live editors keep random ids.
export function seedScript(doc: Y.Doc, content: Op[]) {
    const seed = new Y.Doc();
    try {
        seed.clientID = 0;
        seed.getText('quill').applyDelta(content);
        Y.applyUpdate(doc, Y.encodeStateAsUpdate(seed));
    } finally {
        seed.destroy();
    }
}

export function snapshot(doc: Y.Doc): string {
    const update = Y.encodeStateAsUpdate(doc);
    let binary = '';
    // Do not spread a whole script onto the JS call stack.
    for (let i = 0; i < update.length; i += 16384) {
        binary += String.fromCharCode(...update.subarray(i, i + 16384));
    }
    return btoa(binary);
}

export function mergeSnapshot(doc: Y.Doc, value: string) {
    const update = Uint8Array.from(atob(value), c => c.charCodeAt(0));
    Y.applyUpdate(doc, update);
}
