create table teams
(
    teamId          bigint unsigned                                                                              not null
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

