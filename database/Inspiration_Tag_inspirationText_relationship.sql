create table Inspiration_Tag_inspirationText_relationship
(
    uid           bigint unsigned not null,
    InspirationId bigint unsigned not null,
    TagId         bigint unsigned null
);

create index Inspiration_Tag_inspirationText_relationship_inspirationText_fk
    on Inspiration_Tag_inspirationText_relationship (InspirationId);

create index Inspiration_Tag_relationship_Inspiration_Tag_TagId_fk
    on Inspiration_Tag_inspirationText_relationship (TagId);

