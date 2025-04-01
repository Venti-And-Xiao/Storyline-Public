create table script_personal
(
    ScriptId  bigint unsigned      not null comment 'storyboard的id',
    uid       bigint unsigned      not null,
    isCreator tinyint(1) default 0 not null,
    primary key (ScriptId, uid),
    constraint script_personal_storyboard_StoryboardId_fk
        foreign key (ScriptId) references Script (ScriptId)
            on update cascade on delete cascade,
    constraint script_personal_users_uid_fk
        foreign key (uid) references users (uid)
            on delete cascade
);

