create table judgingUserVerified
(
    uid                 bigint unsigned not null,
    realname            longtext        not null comment '真实姓名',
    age                 int             not null comment '年龄',
    name                text            null,
    email               text            null,
    phone               text            null,
    sex                 text            null,
    QQ                  text            null,
    Wechat              text            null,
    WorkExperience      longtext        not null comment '工作经历',
    RepresentativeWork  longtext        not null comment '代表作',
    EducationBackground longtext        not null comment '只需最高学历即可',
    applyingTime        date            not null,
    replyingTime        date            null,
    rejectedReason      longtext        null,
    ApplicationStatus   varchar(1024)   not null,
    constraint judgingUserVerified_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

