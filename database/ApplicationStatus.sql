create table ApplicationStatus
(
    StatusName        varchar(1024) charset utf8 not null comment '状态名'
        primary key,
    StatusDescription longtext                   not null comment '状态说明'
);

