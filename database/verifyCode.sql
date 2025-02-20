create table verifyCode
(
    uid        bigint unsigned not null,
    email      text            not null,
    code       text            not null,
    expireDate datetime        not null,
    constraint verifyCode_users_uid_fk
        foreign key (uid) references users (uid)
            on update cascade on delete cascade
);

