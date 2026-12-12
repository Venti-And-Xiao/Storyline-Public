import { describe, expect, it } from 'vitest';
import { returnUrl } from './session';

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
