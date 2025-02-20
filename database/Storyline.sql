create table Storyline
(
    StorylineId          bigint unsigned auto_increment comment '故事线编号'
        primary key,
    StorylineName        text                 not null comment '故事线名称',
    StorylineDescription longtext             null,
    cover                longtext             null,
    data                 longtext             null,
    isInTrashBin         tinyint(1) default 0 not null,
    isFinished           tinyint(1) default 0 not null,
    isPublic             tinyint(1) default 0 not null
);

