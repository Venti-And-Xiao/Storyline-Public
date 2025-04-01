create table script_team
(
    ScriptId bigint unsigned not null,
    teamId   bigint unsigned not null,
    constraint script_team_storyboard_StoryboardId_fk
        foreign key (ScriptId) references Script (ScriptId)
            on update cascade on delete cascade,
    constraint script_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

