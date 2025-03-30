/**
 * Interface for MessageClass
 * @export
 * @interface MessageClass
 * @property {string} [messageHash] 通过md5加密的消息内容
 * @property {string} [senderId]    发送者的id
 * @property {'personal' | 'team'} [senderType] 发送者的类型
 * @property {string} [messageContent]  消息内容
 * @property {string} [receiverId]  接收者的id
 * @property {'unread' | 'read'} [status]   消息状态
 * @property {string} [sendDataTime]    发送时间
 */
export interface MessageClass {
    messageHash?: string;
    messageType?: 'system' | 'invitation';
    senderId?: string;
    senderName?: string;
    senderType?: 'personal' | 'team';
    messageContent?: string;
    receiverId?: string;
    status?: 'unread' | 'read';
    sendDataTime?: string;
}
