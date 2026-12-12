import { Routes } from '@angular/router';
import { HelpIndex } from './helpIndex';
import { loginHelpPage } from './login';
import { registerHelpPage } from './register';
import { forgetPasswordPage } from './forgetPassword';
import { personalInfoSettingsPage } from './personalInfoSettings';
import { UserinfoUserIndexPage } from './userinfoUserIndex';
import { HelpStorylineListPage } from './StorylineList';
import { HelpAddStorylinePage } from './addStoryline';
import { HelpEditStorylinePage } from './editStoryline';
import { HelpDeleteStorylinePage } from './deleteStoryline';
import { HelpScripListPage } from './ScriptList';
import { HelpAddScriptPage } from './addScript';
import { HelpEditScriptPage } from './editScript';
import { HelpDeleteScriptPage } from './deleteScript';
import { HelpTalentsDemandPage } from './TalentsDemand';
import { HelpStoryboardListPage } from './StoryboardList';
import { HelpAddStoryboardPage } from './addStoryboard';
import { HelpEditStoryboardPage } from './editStoryboard';
import { HelpAddTeamPage } from './addTeam';
import { PrivacyPolicyPage } from '../dashboard/Privacy_Policy';
import { UserAgreementHelp } from './UserAgreementHelp';

export default [
    { path: '', component: HelpIndex },
    { path: 'CopyrightPage', loadComponent: () => import('../dashboard/copyrightPage').then(m => m.CopyrightPage) },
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
    { path: 'UserAgreementHelp', component: UserAgreementHelp }
] as Routes;
