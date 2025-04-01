create table inspirationScript
(
    inspirationScriptId bigint unsigned auto_increment comment '剧本类型的灵感的id',
    partId              int                        not null comment '这一条记录的id',
    type                varchar(1024) charset utf8 null,
    content             longtext                   null,
    `character`         longtext                   null,
    primary key (inspirationScriptId, partId),
    constraint inspirationScript_inspiration_inspirationid_fk
        foreign key (inspirationScriptId) references inspiration (inspirationid)
            on update cascade on delete cascade
);

