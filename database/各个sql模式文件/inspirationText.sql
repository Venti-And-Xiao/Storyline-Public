create table inspirationText
(
    inspirationTextId bigint unsigned auto_increment
        primary key,
    topic             varchar(255) charset utf8mb4 not null,
    content           mediumtext charset utf8mb4 null,
    uid               bigint unsigned null
);

create index uid
    on inspirationText (uid);
