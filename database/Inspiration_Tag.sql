create table Inspiration_Tag
(
    TagId   bigint unsigned not null
        primary key,
    uid     bigint unsigned not null,
    TagName varchar(20)     null
);

create index tag_users_uid_fk
    on Inspiration_Tag (uid);

