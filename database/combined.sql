create table users
(
    uid           bigint unsigned auto_increment not null
        primary key,
    username      varchar(100) charset utf8                                                                    null,
    name          varchar(100) charset utf8  default (`username`)                                              null,
    password      varchar(1024) charset utf8                                                                   null,
    avatar        varchar(1024) charset utf8 default 'https://www.helloimg.com/i/2024/12/18/6762c0e471474.jpg' null,
    phone         varchar(1024) charset utf8                                                                   null,
    email         varchar(1024) charset utf8                                                                   null,
    sex           varchar(10)                default '未知'                                                    null,
    age           int                                                                                          null,
    introduce     longtext                                                                                     null,
    QQ            varchar(100)                                                                                 null,
    Wechat        varchar(100)                                                                                 null,
    pwdSalt       text                                                                                         null,
    location      text                                                                                         null,
    isVerified    tinyint(1)                 default 0                                                         not null,
    displayPhone  tinyint(1)                 default 0                                                         not null,
    displayEmail  tinyint(1)                 default 0                                                         null,
    displayWechat tinyint(1)                 default 0                                                         null,
    displayQQ     tinyint(1)                 default 0                                                         null,
    constraint users_pk
        unique (username),
    constraint users_pk_2
        unique (email),
    constraint `Necessary Things Are Not Null`
        check ((`username` is not null) and (`password` is not null) and (`username` <> 'unknown')),
	constraint `username only chars and numbers`
		check (regexp_like(`username`,'^[a-zA-Z0-9]+$'))
);

create table teams
(
    teamId          bigint unsigned auto_increment not null
        primary key,
    teamName        varchar(24) charset utf8                                                                     null,
    theWechatOfTeam longtext                                                                                     null,
    teamDescription longtext charset utf8                                                                        null,
    teamCreatorId   int                                                                                          null,
    teamAvatar      varchar(1024) charset utf8 default 'https://www.helloimg.com/i/2025/01/17/678a2259c2cb5.jpg' null,
    theEmailOfTeam  longtext charset utf8                                                                        null,
    thePhoneOfTeam  longtext charset utf8                                                                        null,
    teamVerified    tinyint(1)                 default 0                                                         null,
    teamIntroduce   longtext                                                                                     null,
    location        longtext                                                                                     null,
    constraint teams_pk_2
        unique (teamName),
    constraint teamCreatorIdIsNotNull
        check (`teamCreatorId` is not null),
    constraint teamDescriptionIsNotNull
        check (`teamDescription` is not null),
    constraint teamNameIsNotNull
        check (`teamName` is not null),
    constraint teamVerifiedIsNotNull
        check (`teamVerified` is not null)
);

create table inspiration
(
    inspirationid   bigint unsigned auto_increment
        primary key,
    inspirationType varchar(1024) charset utf8 not null comment '灵感类型',
    uid             bigint unsigned            null,
    constraint 判断是text类型还是Script类型
        check ((`inspirationType` = 'Text') or (`inspirationType` = 'Script'))
);

create index inspiration_users_uid_fk
    on inspiration (uid);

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

create table ApplicationStatus
(
    StatusName        varchar(1024) charset utf8 not null comment '状态名'
        primary key,
    StatusDescription longtext                   not null comment '状态说明'
);

insert into ApplicationStatus (StatusName, StatusDescription) values
    ('未提交', '申请草稿'), ('等待审核', '已提交申请'), ('通过', '审核通过'), ('不通过', '审核未通过');

create table Inspiration_Tag
(
    TagId   bigint unsigned auto_increment not null
        primary key,
    uid     bigint unsigned not null,
    TagName varchar(20) charset utf8mb4 null
);

create index tag_users_uid_fk
    on Inspiration_Tag (uid);

create table Inspiration_Tag_inspirationScript_relationship
(
    uid           bigint unsigned not null,
    InspirationId bigint unsigned not null,
    TagId         bigint unsigned not null,
    primary key (uid, InspirationId),
    constraint Inspiration_Tag_inspirationScript_Inspiration_Tag_TagId_fk
        foreign key (TagId) references Inspiration_Tag (TagId),
    constraint Inspiration_Tag_inspirationScript_relationship_id_fk
        foreign key (InspirationId) references inspiration (inspirationid)
            on update cascade on delete cascade,
    constraint Inspiration_Tag_inspirationScript_relationship_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

create table Inspiration_Tag_inspirationText_relationship
(
    uid           bigint unsigned not null,
    InspirationId bigint unsigned not null,
    TagId         bigint unsigned null
);

create index Inspiration_Tag_inspirationText_relationship_inspirationText_fk
    on Inspiration_Tag_inspirationText_relationship (InspirationId);

create index Inspiration_Tag_relationship_Inspiration_Tag_TagId_fk
    on Inspiration_Tag_inspirationText_relationship (TagId);

create table Invitations
(
    InvitationHashId mediumtext      not null comment '邀请的hash值',
    teamId           bigint unsigned not null comment '剧组Id',
    receiverId       bigint unsigned not null comment '接受者的id',
    status           text            null comment '状态',
    expireTime       datetime        not null comment '过期时间',
    sendTime         datetime        null,
    permissionName   varchar(1024)   null
)
    comment '邀请函';

create index invitations_hash on Invitations (InvitationHashId(64));

create table MessageForUser
(
    messageHash    mediumtext      not null comment '消息序号',
    senderId       bigint unsigned not null comment '发送者的id',
    senderType     text            not null comment '发送者的类型',
    messageContent longtext        not null comment '消息内容',
    receiverId     bigint unsigned not null,
    status         text            not null comment '状态',
    sendDataTime   datetime        not null,
    messageType    text            null,
    constraint 检查_name
        check (`senderType` in ('personal','team')),
	constraint 检查_name_2
		check (`status` in ('unread','read'))
)
comment '用户消息';

create table OnlineUser
(
    token      varchar(1024) charset utf8 not null
        primary key,
    uid        bigint unsigned            not null,
    expireTime datetime                   not null,
    constraint OnlineUser_sessionId_uindex
        unique (token),
    constraint OnlineUser_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

create table PersonnelDemandInformation
(
    PersonnelDemandInformationId int auto_increment
        primary key,
    position                     varchar(40)     null,
    SurplusNumber                int             null,
    salary                       decimal(10, 2)  null,
    RequirementDescription       varchar(255)    null,
    MeansOfPayments              int             null comment '1为日结，2为片酬',
    `condition`                  int             null comment '1为未开始，2为进行中，3为已结束',
    TeamId                       bigint unsigned null,
    contact                      text            not null
);

create index PersonnelDemandInformation_teams_teamId_fk
    on PersonnelDemandInformation (TeamId);

create table RequirementsForItems
(
    RequirementsForItemsId bigint unsigned not null comment '物品需求id',
    teamId                 bigint unsigned not null comment '剧组id',
    ItemName               text            not null comment '物品名',
    RequirementDescription text            null comment '物品描述',
    price                  text            not null comment '定价',
    ItemNumber             bigint          not null,
    MeansOfPayments        text            not null comment '结算方式：1为日结，2为片酬',
    Status                 int             null comment '1为未开始，2为进行中，3为已结束',
    contact                text            null
);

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

create table Storyline_team
(
    StorylineId bigint unsigned not null,
    teamId      bigint unsigned not null,
    primary key (StorylineId, teamId),
    constraint Storyline_team_Storyline_StorylineId_fk
        foreign key (StorylineId) references Storyline (StorylineId)
            on update cascade on delete cascade,
    constraint Storyline_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

create table ThePermissionsInTheTeam
(
    PermissionName        varchar(1024) charset utf8 not null
        primary key,
    PermissionDescription varchar(1024) charset utf8 null,
    constraint ThePermissionsInTheTeam_pk
        unique (PermissionName)
);

insert into ThePermissionsInTheTeam (PermissionName) values
    ('剧组管理员'), ('人事管理员'), ('导演'), ('副导演'), ('编剧'),
    ('剧务'), ('制片人'), ('出品人'), ('制片主任'), ('电影制片人');

create table ThePermissionsOfTheUserInTheTeam
(
    teamId            bigint unsigned            not null,
    uid               bigint unsigned            not null,
    PermissionName    varchar(1024) charset utf8 not null,
    showYouInThisTeam tinyint(1) default 1       not null,
    primary key (teamId, uid),
    constraint ThePermissionsOfTheUserInTheTeam_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade,
    constraint ThePermissionsOfTheUserInTheTeam_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

create index ThePermissionsInTheTeam_PermissionName
    on ThePermissionsOfTheUserInTheTeam (PermissionName);

create table TheRoleOfUsers
(
    ROUId          int auto_increment comment 'Primary Key'
        primary key,
    PermissionName text not null,
    Description    text not null
)
    comment 'The Role of Users';

insert into TheRoleOfUsers (ROUId, PermissionName, Description) values
    (1, 'RoleChecker', '审核个人与剧组认证申请'),
    (4, '取消授权', '移除已有的授权');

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

create table inspirationText
(
    inspirationTextId bigint unsigned auto_increment
        primary key,
    topic             varchar(255) charset utf8mb4 not null,
    content           mediumtext charset utf8mb4 null,
    uid               bigint unsigned null
);

create index uid
    on inspirationText (uid);

create table judgingTeamVerified
(
    applicationId             bigint unsigned auto_increment
        primary key,
    teamId                    bigint unsigned                        not null,
    applyingTime              date                                   null,
    replyingTime              date                                   null,
    ApplicationStatus         varchar(1024) charset utf8 default '等待审核' not null comment '申请状态',
    rejectedReason            longtext                               null comment '拒绝理由',
    theCreatorsOfTeam         longtext                               not null comment '剧组创始人',
    teamDescription           longtext                               not null comment '剧组描述',
    RepresentativeWorksOfTeam longtext                               not null comment '剧组代表作',
    theHistoryOfTheTeam       longtext                               null comment '剧组的历史',
    SocialMediaOfTheTeam      longtext                               not null comment '团队的社交媒体',
    constraint judgingTeamVerified_ApplicationStatus_StatusName_fk
        foreign key (ApplicationStatus) references ApplicationStatus (StatusName),
    constraint judgingTeamVerified_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

create table judgingUserVerified
(
    uid                 bigint unsigned not null,
    realname            longtext        not null comment '真实姓名',
    age                 int             not null comment '年龄',
    name                text            null,
    email               text            null,
    phone               text            null,
    sex                 text            null,
    QQ                  text            null,
    Wechat              text            null,
    WorkExperience      longtext        not null comment '工作经历',
    RepresentativeWork  longtext        not null comment '代表作',
    EducationBackground longtext        not null comment '只需最高学历即可',
    applyingTime        date            not null,
    replyingTime        date            null,
    rejectedReason      longtext        null,
    ApplicationStatus   varchar(1024)   not null,
    constraint judgingUserVerified_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

create table permissionGiven
(
    ROUId       int             not null,
    uid         bigint unsigned not null,
    Description text            not null,
    GivenDate   date            not null,
    expireTime  date            not null,
    OperatorId  int             not null,
    primary key (ROUId, uid),
    constraint rouid_rouid
        foreign key (ROUId) references TheRoleOfUsers (ROUId)
            on delete cascade
)
    comment 'This table contains the permissions given to users by roles';

create index permissionGiven_users_uid_fk
    on permissionGiven (uid);

create index permissionGiven_users_uid_fk_2
    on permissionGiven (OperatorId);

create table recoverCode
(
    email      varchar(1024) not null,
    code       text          not null,
    expireDate datetime      not null
);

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

create table script_team
(
    ScriptId bigint unsigned not null,
    teamId   bigint unsigned not null,
    constraint script_team_storyboard_StoryboardId_fk
        foreign key (ScriptId) references Script (ScriptId)
            on update cascade on delete cascade,
    constraint script_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

create table storyboard
(
    StoryboardId          bigint unsigned auto_increment
        primary key,
    StoryboardName        longtext             not null comment '分镜表名称',
    StoryboardDescription longtext             not null comment '分镜表描述',
    cover                 longtext             not null comment '封面',
    isInTrashBin          tinyint(1) default 0 not null,
    isFinished            tinyint(1) default 0 not null,
    isPublic              tinyint(1) default 0 not null
);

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

create table storyboard_team
(
    storyboardId bigint unsigned not null,
    teamId       bigint unsigned not null,
    constraint storyboard_team_storyboard_StoryboardId_fk
        foreign key (storyboardId) references storyboard (StoryboardId)
            on update cascade on delete cascade,
    constraint storyboard_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

create table verifyCode
(
    uid        bigint unsigned not null,
    email      text            not null,
    code       text            not null,
    expireDate datetime        not null,
    constraint verifyCode_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);
