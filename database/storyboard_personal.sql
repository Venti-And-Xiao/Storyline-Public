create table storyboard_personal
(
    storyboardId bigint unsigned      not null comment 'storyboard的id',
    uid          bigint unsigned      not null,
    isCreator    tinyint(1) default 0 not null,
    primary key (storyboardId, uid),
    constraint storyboard_personal_storyboard_StoryboardId_fk
        foreign key (storyboardId) references storyboard (StoryboardId)
            on update cascade on delete cascade,
    constraint storyboard_personal_users_uid_fk
        foreign key (uid) references users (uid)
            on delete cascade
);

