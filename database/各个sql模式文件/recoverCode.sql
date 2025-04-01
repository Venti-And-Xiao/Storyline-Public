create table recoverCode
(
    email      varchar(1024) not null,
    code       text          not null,
    expireDate datetime      not null
);

