-- 仅适用于已按旧版建表的数据库。请备份并暂停写入，在目标库执行一次。
set @previous_fk_checks = @@session.foreign_key_checks;
set session foreign_key_checks = 0;
alter table users modify uid bigint unsigned not null auto_increment;
alter table teams modify teamId bigint unsigned not null auto_increment;
alter table Inspiration_Tag
    modify TagId bigint unsigned not null auto_increment,
    modify TagName varchar(20) character set utf8mb4 null;
alter table inspirationText
    modify topic varchar(255) character set utf8mb4 not null,
    modify content mediumtext character set utf8mb4 null;
set session foreign_key_checks = @previous_fk_checks;

-- MySQL 8.4 要求外键引用唯一键。剧本分段的复合主键不能仅按第一列引用。
alter table Inspiration_Tag_inspirationScript_relationship
    drop foreign key Inspiration_Tag_inspirationScript_relationship_id_fk,
    add constraint inspiration_script_tag_parent_fk
        foreign key (InspirationId) references inspiration (inspirationid)
        on update cascade on delete cascade;

-- 补充缺失的选项，不覆盖已有名称与说明。
insert into ApplicationStatus (StatusName, StatusDescription) values
    ('未提交', '申请草稿'), ('等待审核', '已提交申请'), ('通过', '审核通过'), ('不通过', '审核未通过')
    on duplicate key update StatusDescription = StatusDescription;
alter table judgingTeamVerified alter column ApplicationStatus set default '等待审核';

insert into ThePermissionsInTheTeam (PermissionName) values
    ('剧组管理员'), ('人事管理员'), ('导演'), ('副导演'), ('编剧'),
    ('剧务'), ('制片人'), ('出品人'), ('制片主任'), ('电影制片人')
    on duplicate key update PermissionName = PermissionName;

insert into TheRoleOfUsers (ROUId, PermissionName, Description)
    select 1, 'RoleChecker', '审核个人与剧组认证申请'
    where not exists (select 1 from TheRoleOfUsers where ROUId = 1 or PermissionName = 'RoleChecker');
insert into TheRoleOfUsers (ROUId, PermissionName, Description)
    select 4, '取消授权', '移除已有的授权'
    where not exists (select 1 from TheRoleOfUsers where ROUId = 4 or PermissionName = '取消授权');

create index invitations_hash on Invitations (InvitationHashId(64));
