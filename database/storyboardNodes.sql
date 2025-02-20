create table storyboardNodes
(
    StoryboardId          bigint unsigned not null,
    StoryboardNodeId      text            null comment '分镜自己的id',
    ShotNumber            bigint          null comment '镜号',
    CameraMotion          longtext        null comment '镜头运动',
    Shots                 longtext        null comment '镜头景别',
    LengthOfTime          longtext        null comment '时长',
    Music                 longtext        null comment '音乐音响',
    DescriptionOfTheShots longtext        null comment '画面内容描述',
    HumanAudio            longtext        null comment '人声',
    VideoUrl              longtext        null comment '视频url',
    precursor             text            not null comment '前驱',
    successor             text            not null,
    constraint storyboardNodes_storyboard_StoryboardId_fk
        foreign key (StoryboardId) references storyboard (StoryboardId)
            on update cascade on delete cascade
)
    comment '分镜（单个）';

