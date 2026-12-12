import { CanDeactivateFn, Routes } from '@angular/router';
import type { EditScript } from './app/pages/functions/Script/EditScript';
import type { StorylineWorkspace } from './app/pages/functions/Storyline/storyline-workspace';

const loadWorkspace = () => import('./app/pages/functions/Storyline/storyline-workspace').then(m => m.StorylineWorkspace);
const saveBeforeLeaving: CanDeactivateFn<StorylineWorkspace | EditScript> = workspace => workspace.canLeave();

export const appRoutes: Routes = [
    {
        path: 'dashboard',
        loadComponent: () => import('./app/layout/component/app.layout').then(m => m.AppLayout),
        children: [
            { path: '', loadComponent: () => import('./app/pages/dashboard/dashboard').then(m => m.Dashboard) },
            { path: 'messageindex', loadComponent: () => import('./app/pages/portal/messageIndex').then(m => m.MessageIndex) },
            { path: 'search', loadComponent: () => import('./app/pages/portal/search').then(m => m.Search) },
            { path: 'StorylineList', loadComponent: () => import('./app/pages/dashboard/storylineList').then(m => m.StorylineList) },
            { path: 'StorylineListTrash', loadComponent: () => import('./app/pages/dashboard/storylineListTrash').then(m => m.StorylineListTrash) },
            { path: 'ScriptList', loadComponent: () => import('./app/pages/dashboard/scriptList').then(m => m.ScriptList) },
            { path: 'WatchInspiration', loadComponent: () => import('./app/pages/dashboard/watchInspiration').then(m => m.WatchInspiration) },
            { path: 'AddInspiration', loadComponent: () => import('./app/pages/dashboard/addInspiration').then(m => m.AddInspiration) },
            { path: 'InspirationType', loadComponent: () => import('./app/pages/dashboard/InspirationType').then(m => m.InspirationType) },
            { path: 'ScriptListTrash', loadComponent: () => import('./app/pages/dashboard/scriptListTrash').then(m => m.ScriptListTrash) },
            { path: 'StoryboardList', loadComponent: () => import('./app/pages/dashboard/storyboardList').then(m => m.StoryboardList) },
            { path: 'CopyrightPage', loadComponent: () => import('./app/pages/dashboard/copyrightPage').then(m => m.CopyrightPage) },
            { path: 'givePermission', loadComponent: () => import('./app/pages/dashboard/givePermission').then(m => m.GivePermission) },
            { path: 'StoryboardListTrash', loadComponent: () => import('./app/pages/dashboard/storyboardListTrash').then(m => m.StoryboardListTrash) },
            { path: 'users', loadComponent: () => import('./app/pages/dashboard/users').then(m => m.usersPage) },
            { path: 'PrivacyPolicyPage', loadComponent: () => import('./app/pages/dashboard/Privacy_Policy').then(m => m.PrivacyPolicyPage) },
            { path: 'UserAgreement', loadComponent: () => import('./app/pages/dashboard/UserAgreement').then(m => m.UserAgreement) }
        ]
    },
    {
        path: 'usr',
        loadComponent: () => import('./app/layout/component/app.layout').then(m => m.AppLayout),
        children: [
            { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
            { path: 'userinfo', loadComponent: () => import('./app/pages/auth/userInfo').then(m => m.UserInfo) },
            { path: 'userinfoUserIndex', loadComponent: () => import('./app/pages/auth/userInfo.userIndex').then(m => m.UserInfoUserIndex) },
            { path: 'userVerify', loadComponent: () => import('./app/pages/auth/userVerify').then(m => m.UserVerify) }
        ]
    },
    {
        path: 'teams',
        loadComponent: () => import('./app/layout/component/app.layout').then(m => m.AppLayout),
        children: [
            { path: '', redirectTo: 'list', pathMatch: 'full' },
            { path: 'list', loadComponent: () => import('./app/pages/team/teamList').then(m => m.TeamList) },
            { path: 'teamManagement', loadComponent: () => import('./app/pages/team/teamManage').then(m => m.teamManagement) },
            { path: 'acceptInvitation', loadComponent: () => import('./app/pages/portal/acceptInvitation').then(m => m.AcceptInvitation) }
        ]
    },
    {
        path: 'portal',
        loadComponent: () => import('./app/layout/component/portal/app.layout.onlyTopbarForPortal').then(m => m.AppLayoutOnlyAppTopbar),
        children: [
            { path: '', loadComponent: () => import('./app/pages/portal/portal').then(m => m.Portal) },
            { path: 'messageindex', loadComponent: () => import('./app/pages/portal/messageIndex').then(m => m.MessageIndex) },
            { path: 'search', loadComponent: () => import('./app/pages/portal/search').then(m => m.Search) },
            {
                path: 'staffacquisition',
                loadComponent: () => import('./app/pages/staffacquisition/staffacquisition').then(m => m.Staffacquisition),
                children: [
                    { path: 'recruit', loadComponent: () => import('./app/pages/staffacquisition/recruitAndAccept/recruit').then(m => m.AppRecruit) },
                    { path: '', loadComponent: () => import('./app/pages/staffacquisition/recruitAndAccept/recruit').then(m => m.AppRecruit) }
                ]
            }
        ]
    },
    {
        path: 'help',
        loadComponent: () => import('./app/layout/component/portal/help/app.layout.for.help').then(m => m.AppLayoutForHelp),
        loadChildren: () => import('./app/pages/help/help.routes')
    },
    {
        path: 'judging',
        loadComponent: () => import('./app/layout/component/app.layout').then(m => m.AppLayout),
        children: [
            { path: '', loadComponent: () => import('./app/pages/dashboard/dashboard').then(m => m.Dashboard) },
            { path: 'personQualifications', loadComponent: () => import('./app/pages/judging/personalQualifications').then(m => m.PersonQualifications) },
            { path: 'personJudging', loadComponent: () => import('./app/pages/judging/personalJuding').then(m => m.PersonJudging) },
            { path: 'teamQualifications', loadComponent: () => import('./app/pages/judging/teamQualifications').then(m => m.TeamQualifications) },
            { path: 'teamJudging', loadComponent: () => import('./app/pages/judging/teamJuding').then(m => m.TeamJudging) },
        ]
    },
    { path: 'login', loadComponent: () => import('./app/pages/auth/login').then(m => m.Login) },
    { path: 'register', loadComponent: () => import('./app/pages/auth/register').then(m => m.Register) },
    { path: 'forgetPassword', loadComponent: () => import('./app/pages/auth/forgetPassword').then(m => m.ForgetPassword) },
    { path: 'empty', loadComponent: () => import('./app/pages/empty/empty').then(m => m.Empty) },
    { path: 'landing', loadComponent: () => import('./app/pages/landing/landing').then(m => m.Landing) },
    { path: '', loadComponent: () => import('./app/pages/landing/landing').then(m => m.Landing) },
    { path: 'notfound', loadComponent: () => import('./app/pages/notfound/notfound').then(m => m.Notfound) },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    {
        path: 'details',
        loadComponent: () => import('./app/layout/component/portal/userinfo/app.layout.for.userinfo').then(m => m.AppLayoutForUserinfo),
        loadChildren: () => import('./app/pages/details/details.routes')
    },
    {
        path: 'details',
        loadComponent: () => import('./app/layout/component/portal/app.layout.onlyTopbarForPortal').then(m => m.AppLayoutOnlyAppTopbar),
        children: [
            { path: 'teamDetails', loadComponent: () => import('./app/pages/details/teamInfoDetail').then(m => m.teamInfoDetail) }
        ]
    },
    {
        path: 'functions',
        loadComponent: () => import('./app/layout/component/Storyline/storyline-layout').then(m => m.StorylineLayout),
        children: [
            { path: 'editStoryline', loadComponent: loadWorkspace, data: { edit: true }, canDeactivate: [saveBeforeLeaving], runGuardsAndResolvers: 'paramsOrQueryParamsChange' },
            { path: 'ViewStoryline', loadComponent: loadWorkspace, canDeactivate: [saveBeforeLeaving], runGuardsAndResolvers: 'paramsOrQueryParamsChange' }
        ]
    },
    {
        path: 'functions',
        loadComponent: () => import('./app/layout/component/Storyboard/app.layout.for.ViewStoryboard').then(m => m.AppLayoutForViewStoryboard),
        children: [
            { path: 'ViewStoryboard', loadComponent: () => import('./app/pages/functions/Storyboard/ViewStoryboard').then(m => m.ViewStoryboard) }
        ]
    },
    {
        path: 'functions',
        loadComponent: () => import('./app/layout/component/Storyboard/app.layout.for.EditStoryboard').then(m => m.AppLayoutForEditStoryboard),
        children: [
            { path: 'editStoryboard', loadComponent: () => import('./app/pages/functions/Storyboard/EditStoryboard').then(m => m.EditStoryboard) }
        ]
    },
    {
        path: 'functions',
        loadComponent: () => import('./app/layout/component/Script/app.layout.for.Script').then(m => m.AppLayoutForScript),
        children: [
            { path: 'editScript', loadComponent: () => import('./app/pages/functions/Script/EditScript').then(m => m.EditScript), canDeactivate: [saveBeforeLeaving], runGuardsAndResolvers: 'paramsOrQueryParamsChange' },
            { path: 'viewScript', loadComponent: () => import('./app/pages/functions/Script/ViewScript').then(m => m.ViewScript) }
        ]
    },
    { path: '**', redirectTo: '/notfound' }
];
