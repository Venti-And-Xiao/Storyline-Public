create table TheRoleOfUsers
(
    ROUId          int auto_increment comment 'Primary Key'
        primary key,
    PermissionName text not null,
    Description    text not null
)
    comment 'The Role of Users';

