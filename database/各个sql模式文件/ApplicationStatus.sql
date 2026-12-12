create table ApplicationStatus
(
    StatusName        varchar(1024) charset utf8 not null comment '状态名'
        primary key,
    StatusDescription longtext                   not null comment '状态说明'
);

insert into ApplicationStatus (StatusName, StatusDescription) values
    ('未提交', '申请草稿'), ('等待审核', '已提交申请'), ('通过', '审核通过'), ('不通过', '审核未通过');
