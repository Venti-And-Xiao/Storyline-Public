export function returnUrl(value: unknown): string {
    if (typeof value !== 'string' || !value) return '/portal';

    try {
        const target = new URL(value, window.location.origin);
        const authPage = /^\/(auth\/|login\b|register\b|forgetPassword\b)/.test(target.pathname);
        if (target.origin === window.location.origin && !authPage) {
            return target.href;
        }
    } catch {
        return '/portal';
    }
    return '/portal';
}

export function saveSession(token: string, username: string, remember: boolean): void {
    let options = '; Path=/; SameSite=Lax';
    if (window.location.protocol === 'https:') options += '; Secure';
    if (remember) options += '; Max-Age=604800';
    document.cookie = 'token=' + encodeURIComponent(token) + options;
    document.cookie = 'username=' + encodeURIComponent(username) + options;
}
