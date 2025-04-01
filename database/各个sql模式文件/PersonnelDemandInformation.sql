create table PersonnelDemandInformation
(
    PersonnelDemandInformationId int auto_increment
        primary key,
    position                     varchar(40)     null,
    SurplusNumber                int             null,
    salary                       decimal(10, 2)  null,
    RequirementDescription       varchar(255)    null,
    MeansOfPayments              int             null comment '1为日结，2为片酬',
    `condition`                  int             null comment '1为未开始，2为进行中，3为已结束',
    TeamId                       bigint unsigned null,
    contact                      text            not null
);

create index PersonnelDemandInformation_teams_teamId_fk
    on PersonnelDemandInformation (TeamId);

