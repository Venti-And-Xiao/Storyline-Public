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
