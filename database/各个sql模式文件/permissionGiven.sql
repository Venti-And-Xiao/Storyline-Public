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

