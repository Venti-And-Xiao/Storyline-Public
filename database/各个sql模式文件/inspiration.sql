create table inspiration
(
    inspirationid   bigint unsigned auto_increment
        primary key,
    inspirationType varchar(1024) charset utf8 not null comment '灵感类型',
    uid             bigint unsigned            null,
    constraint 判断是text类型还是Script类型
        check ((`inspirationType` = _utf8mb3\'Text\') or (`inspirationType` = _utf8mb3\'Script\'))
);

create index inspiration_users_uid_fk
    on inspiration (uid);

