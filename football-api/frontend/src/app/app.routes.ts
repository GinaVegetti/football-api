import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login';
import { PlayerComponent } from './components/player/player';
import { PlayerDetailComponent } from './components/player-detail/player-detail';
import { PlayerEditComponent } from './components/player-edit/player-edit';
import { PlayerCreateComponent } from './components/player-create/player-create';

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
    path: 'players/create',
    component: PlayerCreateComponent,
    canActivate: [authGuard],
  },
  {
    path: 'players/female/:id/edit',
    component: PlayerEditComponent,
    canActivate: [authGuard],
  },
  {
    path: 'players/:id/edit',
    component: PlayerEditComponent,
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