import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { DashboardComponent } from 'src/app/features/jobs/pages/dashboard/dashboard.component';
import { MyCurrentJobsComponent } from 'src/app/features/jobs/pages/my-current-jobs/my-current-jobs.component';
import { MyPostedJobsComponent } from 'src/app/features/jobs/pages/my-posted-jobs/my-posted-jobs.component';

const routes: Routes = [
  { path: '', redirectTo: '/my-current-jobs', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'my-current-jobs', component: MyCurrentJobsComponent },
  { path: 'my-posted-jobs', component: MyPostedJobsComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
