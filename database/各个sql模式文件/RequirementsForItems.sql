create table RequirementsForItems
(
    RequirementsForItemsId bigint unsigned not null comment '物品需求id',
    teamId                 bigint unsigned not null comment '剧组id',
    ItemName               text            not null comment '物品名',
    RequirementDescription text            null comment '物品描述',
    price                  text            not null comment '定价',
    ItemNumber             bigint          not null,
    MeansOfPayments        text            not null comment '结算方式：1为日结，2为片酬',
    Status                 int             null comment '1为未开始，2为进行中，3为已结束',
    contact                text            null
);

