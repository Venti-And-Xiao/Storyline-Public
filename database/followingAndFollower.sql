create table followingAndFollower
(
    followingUid bigint unsigned not null comment '关注者的UID',
    FollowerUid  bigint unsigned not null comment '被关注者的UID',
    constraint followingAndFollower_users_uid_fk_2
        foreign key (followingUid) references users (uid),
    constraint `followingUid can't equal FollowerUid`
        check (`followingUid` <> `FollowerUid`)
)
    comment '关注者和被关注者的关系表';

create index followingAndFollower_users_uid_fk
    on followingAndFollower (FollowerUid);

