create table MessageForUser
(
    messageHash    mediumtext      not null comment '消息序号',
    senderId       bigint unsigned not null comment '发送者的id',
    senderType     text            not null comment '发送者的类型',
    messageContent longtext        not null comment '消息内容',
    receiverId     bigint unsigned not null,
    status         text            not null comment '状态',
    sendDataTime   datetime        not null,
    messageType    text            null,
    constraint 检查_name
        check (`senderType` in (_utf8mb4\'personal\',_utf8mb4\'team\')),
	constraint 检查_name_2
		check (`status` in (_utf8mb4\'unread\',_utf8mb4\'read\'))
)
comment '用户消息';

