create table Invitations
(
    InvitationHashId mediumtext      not null comment '邀请的hash值',
    teamId           bigint unsigned not null comment '剧组Id',
    receiverId       bigint unsigned not null comment '接受者的id',
    status           text            null comment '状态',
    expireTime       datetime        not null comment '过期时间',
    sendTime         datetime        null,
    permissionName   varchar(1024)   null
)
    comment '邀请函';

create index invitations_hash on Invitations (InvitationHashId(64));
