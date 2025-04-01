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

