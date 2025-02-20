create table judgingUserVerified
(
    ApplicationId       bigint unsigned auto_increment
        primary key,
    uid                 bigint unsigned            not null,
    ApplicationStatus   varchar(1024) charset utf8 not null,
    applyingTime        date                       not null,
    replyingTime        date                       null,
    rejectedReason      longtext                   null,
    realname            longtext                   not null comment '真实姓名',
    age                 int                        not null comment '年龄',
    WorkExperience      longtext                   not null comment '工作经历',
    RepresentativeWork  longtext                   not null comment '代表作',
    EducationBackground longtext                   not null comment '只需最高学历即可',
    name                int                        null,
    constraint judgingUserVerified_ApplicationStatus_StatusName_fk
        foreign key (ApplicationStatus) references ApplicationStatus (StatusName),
    constraint judgingUserVerified_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

create index judgingUserVerified_replyingTime_index
    on judgingUserVerified (replyingTime desc);

