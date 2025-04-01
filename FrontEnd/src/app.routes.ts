import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { Login } from './app/pages/auth/login';
import { Register } from './app/pages/auth/register';
import { Portal } from './app/pages/portal/portal';
import { AppLayoutOnlyAppTopbar } from './app/layout/component/portal/app.layout.onlyTopbarForPortal';
import { UserInfo } from './app/pages/auth/userInfo';
import { AppLayoutForUserinfo } from './app/layout/component/portal/userinfo/app.layout.for.userinfo';
import { Empty } from './app/pages/empty/empty';
import { Search } from './app/pages/portal/search';
import { AppLayoutForEditStoryline } from './app/layout/component/Storyline/app.layout.for.EditStoryline';
import { EditStoryline } from './app/pages/functions/Storyline/EditStoryline';
import { StorylineList } from './app/pages/dashboard/storylineList';
import { AppLayoutForViewStoryline } from './app/layout/component/Storyline/app.layout.for.ViewStoryline';
import { UserInfoUserIndex } from './app/pages/auth/userInfo.userIndex';
import { ScriptList } from './app/pages/dashboard/scriptList';
import { StoryboardList } from './app/pages/dashboard/storyboardList';
import { UserVerify } from './app/pages/auth/userVerify';
import { TeamList } from './app/pages/team/teamList';
import { teamInfoDetail } from './app/pages/details/teamInfoDetail';
import { teamManagement } from './app/pages/team/teamManage';
import { Staffacquisition } from './app/pages/staffacquisition/staffacquisition';
import { AppRecruit } from './app/pages/staffacquisition/recruitAndAccept/recruit';
import { WatchInspiration } from './app/pages/dashboard/watchInspiration';
import { CopyrightPage } from './app/pages/dashboard/copyrightPage';
import { GivePermission } from './app/pages/dashboard/givePermission';
import { ViewStoryboard } from './app/pages/functions/Storyboard/ViewStoryboard';
import { EditStoryboard } from './app/pages/functions/Storyboard/EditStoryboard';
import { AppLayoutForViewStoryboard } from './app/layout/component/Storyboard/app.layout.for.ViewStoryboard';
import { AppLayoutForEditStoryboard } from './app/layout/component/Storyboard/app.layout.for.EditStoryboard';
import { StoryboardListTrash } from './app/pages/dashboard/storyboardListTrash';
import { StorylineListTrash } from './app/pages/dashboard/storylineListTrash';
import { ScriptListTrash } from './app/pages/dashboard/scriptListTrash';
import { ForgetPassword } from './app/pages/auth/forgetPassword';
import { ViewStoryline } from './app/pages/functions/Storyline/ViewStoryline';
import { EditScript } from './app/pages/functions/Script/EditScript';
import { AppLayoutForScript } from './app/layout/component/Script/app.layout.for.Script';
import { AppLayoutForHelp } from './app/layout/component/portal/help/app.layout.for.help';
import { HelpIndex } from './app/pages/help/helpIndex';
import { CopyrightPageInHelp } from './app/pages/help/copyrightPageInHelp';
import { AddInspiration } from './app/pages/dashboard/addInspiration';
import { ViewScript } from './app/pages/functions/Script/ViewScript';
import { InspirationType } from './app/pages/dashboard/InspirationType';
import { loginHelpPage } from './app/pages/help/login';
import { registerHelpPage } from './app/pages/help/register';
import { forgetPasswordPage } from './app/pages/help/forgetPassword';
import { personalInfoSettingsPage } from './app/pages/help/personalInfoSettings';
import { UserinfoUserIndexPage } from './app/pages/help/userinfoUserIndex';
import { HelpStorylineListPage } from './app/pages/help/StorylineList';
import { HelpAddStorylinePage } from './app/pages/help/addStoryline';
import { HelpEditStorylinePage } from './app/pages/help/editStoryline';
import { HelpDeleteStorylinePage } from './app/pages/help/deleteStoryline';
import { HelpDeleteScriptPage } from './app/pages/help/deleteScript';
import { HelpScripListPage } from './app/pages/help/ScriptList';
import { HelpAddScriptPage } from './app/pages/help/addScript';
import { HelpEditScriptPage } from './app/pages/help/editScript';
import { HelpTalentsDemandPage } from './app/pages/help/TalentsDemand';
import { HelpStoryboardListPage } from './app/pages/help/StoryboardList';
import { HelpAddStoryboardPage } from './app/pages/help/addStoryboard';
import { HelpEditStoryboardPage } from './app/pages/help/editStoryboard';
import { HelpAddTeamPage } from './app/pages/help/addTeam';
import { TeamQualifications } from './app/pages/judging/teamQualifications';
import { PersonQualifications } from './app/pages/judging/personalQualifications';
import { TeamJudging } from './app/pages/judging/teamJuding';
import { PersonJudging } from './app/pages/judging/personalJuding';
import { MessageIndex } from './app/pages/portal/messageIndex';
import { usersPage } from './app/pages/dashboard/users';
import { AcceptInvitation } from './app/pages/portal/acceptInvitation';
import { PrivacyPolicyPage } from './app/pages/dashboard/Privacy_Policy';
import { UserAgreement } from './app/pages/dashboard/UserAgreement';
import { UserAgreementHelp } from './app/pages/help/UserAgreementHelp';
import { AcknowledgementsHelp } from './app/pages/help/ACKNOWLEDGEMENTS';
import { Acknowledgements } from './app/pages/dashboard/ACKNOWLEDGEMENTS';

export const appRoutes: Routes = [
    {
        path: 'dashboard',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'messageindex', component: MessageIndex },
            { path: 'search', component: Search },
            { path: 'StorylineList', component: StorylineList },
            { path: 'StorylineListTrash', component: StorylineListTrash },
            { path: 'ScriptList', component: ScriptList },
            { path: 'WatchInspiration', component: WatchInspiration },
            { path: 'AddInspiration', component: AddInspiration },
            { path: 'InspirationType', component: InspirationType },
            { path: 'ScriptListTrash', component: ScriptListTrash },
            { path: 'StoryboardList', component: StoryboardList },
            { path: 'CopyrightPage', component: CopyrightPage },
            { path: 'givePermission', component: GivePermission },
            { path: 'StoryboardListTrash', component: StoryboardListTrash },
            { path: 'users', component: usersPage },
            { path: 'PrivacyPolicyPage', component: PrivacyPolicyPage },
            { path: 'UserAgreement', component: UserAgreement },
            { path: 'Acknowledgements', component: Acknowledgements }
        ]
    },
    {
        path: 'usr',
        component: AppLayout,       // AppLayout 包含了 AppTopbar, AppSidebar
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'userinfo', component: UserInfo },
            { path: 'userinfoUserIndex', component: UserInfoUserIndex },
            { path: 'userVerify', component: UserVerify }
        ]
    },
    {
        path: 'teams',
        component: AppLayout,
        children: [
            // { path: '' },
            { path: 'list', component: TeamList },
            { path: 'teamManagement', component: teamManagement },
            { path: 'acceptInvitation', component: AcceptInvitation }
            // { path: 'createATeam' },
            // { path: 'modifyATeam' }
        ]
    },
    {
        path: 'portal',
        component: AppLayoutOnlyAppTopbar,      // AppLayout 包含了 AppTopbar
        children: [
            { path: '', component: Portal },
            { path: 'messageindex', component: MessageIndex },
            { path: 'search', component: Search },
            {
                path: 'staffacquisition',
                component: Staffacquisition,
                children: [
                    { path: 'recruit', component: AppRecruit },
                    { path: '', component: AppRecruit }
                    //{path: 'accept', component: }
                ]
            }
        ]
    },
    {
        path: 'help',
        component: AppLayoutForHelp,
        children: [
            { path: '', component: HelpIndex },
            { path: 'CopyrightPage', component: CopyrightPageInHelp },
            { path: 'login', component: loginHelpPage },
            { path: 'register', component: registerHelpPage },
            { path: 'forgetPassword', component: forgetPasswordPage },
            { path: 'personalInfoSettings', component: personalInfoSettingsPage },
            { path: 'userinfoUserIndex', component: UserinfoUserIndexPage },
            { path: 'StorylineList', component: HelpStorylineListPage },
            { path: 'AddStoryline', component: HelpAddStorylinePage },
            { path: 'editStoryline', component: HelpEditStorylinePage },
            { path: 'deleteStoryline', component: HelpDeleteStorylinePage },
            { path: 'scriptList', component: HelpScripListPage },
            { path: 'addScript', component: HelpAddScriptPage },
            { path: 'editScript', component: HelpEditScriptPage },
            { path: 'deleteScript', component: HelpDeleteScriptPage },
            { path: 'talentDemand', component: HelpTalentsDemandPage },
            { path: 'storyboardList', component: HelpStoryboardListPage },
            { path: 'addStoryboard', component: HelpAddStoryboardPage },
            { path: 'editStoryboard', component: HelpEditStoryboardPage },
            { path: 'addTeam', component: HelpAddTeamPage },
            { path: 'PrivacyPolicyPageHelp', component: PrivacyPolicyPage },
            { path: 'UserAgreementHelp', component: UserAgreementHelp },
            { path: 'AcknowledgementsHelp', component: AcknowledgementsHelp }
        ]
    },
    {
        path: 'judging',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'personQualifications', component: PersonQualifications },
            { path: 'personJudging', component:PersonJudging },
            { path: 'teamQualifications', component: TeamQualifications },
            { path: 'teamJudging', component:TeamJudging },
        ]
    },
    // {
    //     path: '',
    //     component: AppLayoutOnlyAppTopbar,
    //     children: [
    //         { path: 'search', component: Search },
    //         { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
    //         { path: 'documentation', component: Documentation },
    //         { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
    //     ]
    // },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'forgetPassword', component: ForgetPassword },
    { path: 'empty', component: Empty },
    { path: 'landing', component: Landing },
    { path: '', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    {
        path: 'details',
        component: AppLayoutForUserinfo,        // AppLayout 包含了 AppTopbar, AppSidebarForUserinfo
        loadChildren: () => import('./app/pages/details/details.routes')
    },
    {
        path: 'details',
        component: AppLayoutOnlyAppTopbar,        // AppLayout 包含了 AppTopbar, AppSidebarForUserinfo
        children: [
            { path: 'teamDetails', component: teamInfoDetail }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForEditStoryline,       // AppLayout 包含了 AppTopbar, AppSidebarEditStoryline
        children: [
            { path: 'editStoryline', component: EditStoryline }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForViewStoryline,       // AppLayout 包含了 AppTopbar, AppSidebarViewStoryline
        children: [
            { path: 'ViewStoryline', component: ViewStoryline }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForViewStoryboard,       // AppLayout 包含了 AppTopbar, AppSidebarViewStoryline
        children: [
            { path: 'ViewStoryboard', component: ViewStoryboard }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForEditStoryboard,       // AppLayout 包含了 AppTopbar, AppSidebarViewStoryline
        children: [
            { path: 'editStoryboard', component: EditStoryboard }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForScript,
        children: [
            { path: 'editScript', component: EditScript }
        ]
    },
    {
        path: 'functions',
        component: AppLayoutForScript,
        children: [
            { path: 'viewScript', component: ViewScript }
        ]
    },
    { path: '**', redirectTo: '/notfound' }
];
