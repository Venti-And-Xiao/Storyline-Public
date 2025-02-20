create table Inspiration_Tag_inspirationScript_relationship
(
    uid           bigint unsigned not null,
    InspirationId bigint unsigned not null,
    TagId         bigint unsigned not null,
    primary key (uid, InspirationId),
    constraint Inspiration_Tag_inspirationScript_Inspiration_Tag_TagId_fk
        foreign key (TagId) references Inspiration_Tag (TagId),
    constraint Inspiration_Tag_inspirationScript_relationship_id_fk
        foreign key (InspirationId) references inspirationScript (inspirationScriptId)
            on update cascade on delete cascade,
    constraint Inspiration_Tag_inspirationScript_relationship_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

