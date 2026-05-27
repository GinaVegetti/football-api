import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { PlayerComponent } from './components/player/player';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent,
  },
  {
    path: 'players',
    component: PlayerComponent,
  },
];