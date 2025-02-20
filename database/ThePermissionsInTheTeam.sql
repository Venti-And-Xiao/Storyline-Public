create table ThePermissionsInTheTeam
(
    PermissionName        varchar(1024) charset utf8 not null
        primary key,
    PermissionDescription varchar(1024) charset utf8 null,
    constraint ThePermissionsInTheTeam_pk
        unique (PermissionName)
);

