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
