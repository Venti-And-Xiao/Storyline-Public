/**
 * this.avatar = data.avatar;
 *             this.name = data.name;
 *             this.role = '导演';
 *             this.QQ = data.QQ;
 *             this.email = data.email;
 *             this.phone = data.phone;
 *             this.wechat = data.wechat;
 *             this.sex = data.sex;
 *             this.username = data.username;
 */

export interface User {
    name: string;
    avatar: string;
    role: string;
    QQ: string;
    email: string;
    phone: string;
    wechat: string;
    username: string;
    isVerified: boolean;
}
