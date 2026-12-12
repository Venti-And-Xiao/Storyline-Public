export function isImage(url: string) {
    return /\.(jpe?g|png|gif|bmp|webp|svg)(?:[?#]|$)/i.test(url);
}

export function isVideo(url: string) {
    return /\.(mp4|webm|ogg)(?:[?#]|$)/i.test(url);
}
