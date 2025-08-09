import { Routes } from '@angular/router';
import { AgencyMasterComponent } from './components/agency-master/agency-master.component';
import { CustomerJobSiteComponent } from './components/customer-job-site/customer-job-site.component';

export const routes: Routes = [
  { path: '', redirectTo: '/agency-master', pathMatch: 'full' },
  { path: 'agency-master', component: AgencyMasterComponent },
  { path: 'customer-job-site', component: CustomerJobSiteComponent }
];
