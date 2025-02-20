create table OnlineUser
(
    token      varchar(1024) charset utf8 not null
        primary key,
    uid        bigint unsigned            not null,
    expireTime datetime                   not null,
    constraint OnlineUser_sessionId_uindex
        unique (token),
    constraint OnlineUser_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

