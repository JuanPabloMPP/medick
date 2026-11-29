import { Routes } from '@angular/router';
import { LandingPage } from './components/landing-page/landing-page';
import { Login } from './components/login/login';
import { Dashboard } from './components/dashboard/dashboard';
import { AgendaMedica } from './components/agenda-medica/agenda-medica';
import { HistoriaClinica } from './components/historia-clinica/historia-clinica';

export const routes: Routes = [
  { path: '', component: LandingPage },
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard },
  { path: 'agenda', component: AgendaMedica },
  { path: 'historia-clinica', component: HistoriaClinica },
  { path: '**', redirectTo: '' }
];
