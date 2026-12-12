import { Title } from '@angular/platform-browser';
import { MessageService } from 'primeng/api';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UserInfo } from './userInfo';

function setup() {
    const messages = new MessageService();
    const toast = vi.spyOn(messages, 'add');
    const page = new UserInfo(messages, new Title(document));
    const fetch = vi.fn<typeof window.fetch>();
    vi.stubGlobal('fetch', fetch);
    return { page, fetch, toast };
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('个人信息设置', () => {
    it('保存头像和取消编辑基本资料都保留其他区块的草稿', async () => {
        const { page, fetch } = setup();
        fetch.mockResolvedValueOnce(Response.json({
            status: 'success', name: '原名', avatar: 'original', phone: 'old'
        }));
        await page.getUserInfo();
        page.profile.basic.name = '新名';
        page.profile.contact.phone = 'new';
        page.profile.picture.avatar = 'changed';
        fetch.mockResolvedValueOnce(Response.json({ status: 'success' }));
        await page.saveUserInfo('picture');
        expect(fetch.mock.calls[1][1]?.body).toBe(JSON.stringify({ avatar: 'changed' }));
        page.cancel('basic');
        expect(page.profile.basic.name).toBe('原名');
        expect(page.profile.contact.phone).toBe('new');
        page.profile.picture.avatar = 'unsaved';
        page.cancel('picture');
        expect(page.profile.picture.avatar).toBe('changed');
    });

    it('邮箱通过验证码修改后立即显示，失败时保留原邮箱', async () => {
        const { page, fetch } = setup();
        page.email = 'original@example.com';
        page.newEmail = ' new@example.com ';
        page.verifyCode = '123456';
        fetch.mockResolvedValueOnce(Response.json({ status: 'failed' }));
        await page.runChangeEmail();
        expect(page.email).toBe('original@example.com');
        fetch.mockResolvedValueOnce(Response.json({ status: 'success' }));
        await page.runChangeEmail();
        expect(page.email).toBe('new@example.com');
    });

    it('删除账号和修改密码都要求两次输入一致', async () => {
        const { page, fetch, toast } = setup();
        await page.runDeleteUser();
        page.password = 'sample';
        page.passwordAgain = 'different';
        await page.runDeleteUser();
        page.oldPassword = 'old';
        page.newPassword = 'Example1';
        page.newPasswordAgain = 'Example2';
        await page.runChangePassword();
        expect(fetch).not.toHaveBeenCalled();
        expect(toast).toHaveBeenCalledTimes(3);
    });
});
