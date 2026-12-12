import { describe, expect, it, vi } from 'vitest';
import { redirectToLogin, returnUrl } from './session';

describe('登录后跳转', () => {
    it('保留同源页面的查询参数与片段', () => {
        expect(returnUrl('/help?page=1#account')).toBe(window.location.origin + '/help?page=1#account');
    });

    it('外部地址和登录页均回到门户', () => {
        for (const value of ['https://example.invalid/', '//example.invalid/', '/login', '/auth/register', null]) {
            expect(returnUrl(value)).toBe('/portal');
        }
    });
});

it('菜单与顶栏同时发现登录过期时，只跳转一次并保留原页面', () => {
    const replace = vi.fn();
    const href = window.location.origin + '/dashboard/StoryboardList?type=all';
    vi.stubGlobal('window', { location: { href, replace } });
    try {
        redirectToLogin();
        redirectToLogin();
        expect(replace).toHaveBeenCalledTimes(1);
        expect(replace).toHaveBeenCalledWith('/auth/login?referer=' + encodeURIComponent(href));
    } finally {
        vi.unstubAllGlobals();
    }
});
