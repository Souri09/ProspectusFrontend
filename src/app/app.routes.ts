import { Routes } from '@angular/router';
import { AuthGuard } from './interceptors/auth.guard';
import { Companies } from './companies/companies';
import { Collaborators } from './collaborators/collaborators';
import { Login } from './login/login';
import { Addclient } from './addclient/addclient';
import { Companiesimport } from './companiesimport/companiesimport';
import { Calendar } from './calendar/calendar';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Routes publiques
  { path: 'login', component: Login },
  { path: 'addclient', component: Addclient },

  // Routes protégées
  {
    path: '',
    canActivateChild: [AuthGuard],
    children: [
      { path: 'companies', component: Companies },
      { path: 'collaborators', component: Collaborators },
            { path: 'companiesimport', component: Companiesimport },
            {path:'calendar',component:Calendar}

    ],
  },

  // 404 - Page non trouvée
];