create table Storyline_personal
(
    StorylineId bigint unsigned      not null,
    uid         bigint unsigned      not null,
    isCreator   tinyint(1) default 0 not null,
    primary key (StorylineId, uid),
    constraint Storyline_personal_Storyline_StorylineId_fk
        foreign key (StorylineId) references Storyline (StorylineId)
            on update cascade on delete cascade,
    constraint Storyline_personal_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

