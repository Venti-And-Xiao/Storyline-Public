create table ScriptNodes
(
    ScriptId       bigint unsigned not null,
    ScriptNodeId   text            not null,
    ScriptNodeType text            not null comment '台词的类别（旁白、人物对话、场景描述、镜头语言）',
    `Character`    text            null comment '角色',
    Content        mediumtext      null comment '台词内容',
    LensLanguage   text            null comment '镜头语言',
    precursor      text            null comment '前驱',
    successor      text            null comment '后继'
);

