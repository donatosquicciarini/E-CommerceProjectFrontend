import { Routes } from '@angular/router';
import { Dashboard } from './componenti/dashboard/dashboard';
import { Home } from './componenti/home/home';

export const routes: Routes = [
  {
    // path vuoto: la dashboard fa da cornice, ma non compare nell'indirizzo
    path: '', component: Dashboard, children: [
      // qui vanno le pagine
      { path: '', component: Home, pathMatch: 'full' }
]
    
  },
   { path: '**', redirectTo: '' } 
]