import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { PlayerComponent } from './components/player/player';
import { PlayerDetailComponent } from './components/player-detail/player-detail';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent,
  },
  {
    path: 'players',
    component: PlayerComponent,
    canActivate: [authGuard],
  },
  {
    path: 'players/female/:id',
    component: PlayerDetailComponent,
    canActivate: [authGuard],
  },
  {
    path: 'players/:id',
    component: PlayerDetailComponent,
    canActivate: [authGuard],
  },
];