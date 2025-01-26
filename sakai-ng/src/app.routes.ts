import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { Login } from './app/pages/auth/login';
import { Register } from './app/pages/auth/register';
import { Portal } from './app/pages/portal/portal';
import { AppLayoutOnlyAppTopbar } from './app/layout/component/app.layout.onlyTopbarForPortal';
import { UserInfo } from './app/pages/auth/userInfo';
import { AppLayoutForUserinfo } from './app/layout/component/app.layout.for.userinfo';
import { Empty } from './app/pages/empty/empty';
import { SearchUser } from './app/pages/portal/searchUser';

export const appRoutes: Routes = [
    {
        path: 'dashboard',
        component: AppLayout,
        children: [
            { path: '', component: Dashboard },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') },
            { path: 'userinfo', component: UserInfo }
        ]
    },
    {
        path: 'portal',
        component: AppLayoutOnlyAppTopbar,
        children: [
            { path: '', component: Portal },
            { path: 'searchUser', component: SearchUser },
            { path: 'uikit', loadChildren: () => import('./app/pages/uikit/uikit.routes') },
            { path: 'documentation', component: Documentation },
            { path: 'pages', loadChildren: () => import('./app/pages/pages.routes') }
        ]
    },
    { path: '', component: Landing },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'empty', component: Empty },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    {
        path: 'details',
        component: AppLayoutForUserinfo,
        loadChildren: () => import('./app/pages/details/details.routes')
    },
    { path: '**', redirectTo: '/notfound' }
];
