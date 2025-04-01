create table storyboard_team
(
    storyboardId bigint unsigned not null,
    teamId       bigint unsigned not null,
    constraint storyboard_team_storyboard_StoryboardId_fk
        foreign key (storyboardId) references storyboard (StoryboardId)
            on update cascade on delete cascade,
    constraint storyboard_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

