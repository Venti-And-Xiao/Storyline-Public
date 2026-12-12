import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { isImage, isVideo } from './shot-media';

interface VideoPlayer {
    destroy(): void;
}

declare const MuiPlayer: new (options: {
    autoplay: boolean;
    pageHead: boolean;
    container: HTMLElement;
    src: string;
}) => VideoPlayer;

@Component({
    selector: 'app-shot-preview',
    standalone: true,
    imports: [Dialog],
    templateUrl: './shot-preview.html'
})
export class ShotPreview implements OnDestroy {
    @ViewChild('container') container?: ElementRef<HTMLElement>;
    private player?: VideoPlayer;
    visible = false;
    url = '';
    readonly isImage = isImage;
    readonly isVideo = isVideo;

    open(url: string) {
        this.url = url;
        this.visible = true;
    }

    showVideo() {
        if (!isVideo(this.url) || !this.container) return;
        this.player = new MuiPlayer({
            autoplay: true,
            pageHead: false,
            container: this.container.nativeElement,
            src: this.url
        });
    }

    close() {
        this.player?.destroy();
        this.player = undefined;
        this.url = '';
    }

    ngOnDestroy() {
        this.close();
    }
}
