import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    loadComponent:() =>
      import('./features/meters/meters-page').then(m=> m.MetersPageComponent)
  }
];
