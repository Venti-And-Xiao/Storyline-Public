create table inspirationText
(
    inspirationTextId bigint unsigned auto_increment
        primary key,
    topic             varchar(255)    not null,
    content           varchar(255)    null,
    uid               bigint unsigned null
);

create index uid
    on inspirationText (uid);

