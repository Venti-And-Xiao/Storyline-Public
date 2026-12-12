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
