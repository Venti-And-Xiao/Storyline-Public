// Coalesce edits while the previous snapshot is in flight. Only a successful write
// acknowledges that revision. A failed request stays dirty and can be retried.
export class SaveQueue {
    private revision = 0;
    private saved = 0;
    private pending?: Promise<boolean>;
    private timer?: ReturnType<typeof setTimeout>;
    private stopped = false;
    error = '';

    constructor(
        private readonly write: () => Promise<void>,
        private readonly busy: () => boolean,
        private readonly notify?: () => void,
        private readonly delay = 1500
    ) {}

    get dirty() { return this.revision !== this.saved; }
    get saving() { return !!this.pending; }

    changed() {
        const firstChange = !this.dirty;
        this.revision++;
        if (firstChange) this.notify?.();
        this.schedule();
    }

    private schedule() {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            if (this.busy()) this.schedule();
            else void this.flush();
        }, this.delay);
    }

    flush(): Promise<boolean> {
        clearTimeout(this.timer);
        if (this.pending) return this.pending;
        if (this.stopped) return Promise.resolve(false);
        if (this.busy()) {
            if (this.dirty) this.schedule();
            return Promise.resolve(false);
        }
        if (!this.dirty) return Promise.resolve(true);
        this.pending = this.drain().finally(() => {
            this.pending = undefined;
            if (!this.stopped) this.notify?.();
        });
        this.notify?.();
        return this.pending;
    }

    private async drain() {
        this.error = '';
        while (this.dirty && !this.stopped) {
            if (this.busy()) {
                this.schedule();
                return false;
            }
            const snapshot = this.revision;
            try {
                await this.write();
                this.saved = snapshot;
            } catch (error) {
                this.error = error instanceof Error ? error.message : '网络异常，请重试';
                return false;
            }
        }
        return !this.dirty;
    }

    dispose() {
        this.stopped = true;
        clearTimeout(this.timer);
    }
}
