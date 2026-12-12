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

let redirectingToLogin = false;

export function redirectToLogin(rememberPage = true): void {
    // The menu and top bar load concurrently. Only one failed request should navigate.
    if (redirectingToLogin) return;
    redirectingToLogin = true;
    document.cookie = 'token=; Max-Age=0; Path=/';
    document.cookie = 'username=; Max-Age=0; Path=/';
    const next = rememberPage ? '?referer=' + encodeURIComponent(window.location.href) : '';
    window.location.replace('/auth/login' + next);
}
