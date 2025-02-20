create table Storyline_team
(
    StorylineId bigint unsigned not null,
    teamId      bigint unsigned not null,
    primary key (StorylineId, teamId),
    constraint Storyline_team_Storyline_StorylineId_fk
        foreign key (StorylineId) references Storyline (StorylineId)
            on update cascade on delete cascade,
    constraint Storyline_team_teams_teamId_fk
        foreign key (teamId) references teams (teamId)
            on update cascade on delete cascade
);

