create table Script
(
    ScriptId          bigint unsigned auto_increment
        primary key,
    ScriptName        longtext             not null comment '分镜表名称',
    ScriptDescription longtext             not null comment '分镜表描述',
    cover             longtext             not null comment '封面',
    isInTrashBin      tinyint(1) default 0 not null,
    isFinished        tinyint(1) default 0 not null,
    isPublic          tinyint(1) default 0 not null,
    ScriptContent     longtext             null
);

