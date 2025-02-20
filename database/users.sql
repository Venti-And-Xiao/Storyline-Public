create table users
(
    uid           bigint unsigned                                                                              not null
        primary key,
    username      varchar(100) charset utf8                                                                    null,
    name          varchar(100) charset utf8  default (`username`)                                              null,
    password      varchar(1024) charset utf8                                                                   null,
    avatar        varchar(1024) charset utf8 default 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg' null,
    phone         varchar(1024) charset utf8                                                                   null,
    email         varchar(1024) charset utf8                                                                   null,
    sex           varchar(10)                default '未知'                                                    null,
    age           int                                                                                          null,
    introduce     longtext                                                                                     null,
    QQ            varchar(100)                                                                                 null,
    Wechat        varchar(100)                                                                                 null,
    pwdSalt       text                                                                                         null,
    location      text                                                                                         null,
    isVerified    tinyint(1)                 default 0                                                         not null,
    displayPhone  tinyint(1)                 default 0                                                         not null,
    displayEmail  tinyint(1)                 default 0                                                         null,
    displayWechat tinyint(1)                 default 0                                                         null,
    displayQQ     tinyint(1)                 default 0                                                         null,
    constraint users_pk
        unique (username),
    constraint users_pk_2
        unique (email),
    constraint `Necessary Things Are Not Null`
        check ((`username` is not null) and (`password` is not null) and (`username` <> _utf8mb3\'unknown\')),
	constraint `username only chars and numbers`
		check (regexp_like(`username`,_utf8mb3\'^[a-zA-Z0-9]+$\'))
);

