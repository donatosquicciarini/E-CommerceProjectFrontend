import { Routes } from '@angular/router';
import { Dashboard } from './componenti/dashboard/dashboard';

export const routes: Routes = [
  {
    // path vuoto: la dashboard fa da cornice, ma non compare nell'indirizzo
    path: '', component: Dashboard, children: [
      // qui vanno le pagine
    ]
  },
   { path: '**', redirectTo: '' },
];
