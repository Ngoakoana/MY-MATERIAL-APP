import { Routes } from '@angular/router';
import { OrdersComponent } from './orders/orders.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CustomersComponent } from './customers/customers.component';
import { DeliveryNotesComponent } from './delivery-notes/delivery-notes.component';
import { MaterialComponent } from './material/material.component';
import { QoutesComponent } from './quote/qoutes.component';
import { RecieptsComponent } from './receipts/reciepts.component';
import { LandingPageComponent } from './landing-page/landing-page.component';

export const routes: Routes = [
  { path: 'orders', component: OrdersComponent },
  {path: 'dashboard',component: DashboardComponent},
  {path: 'customers',component: CustomersComponent},
  {path: 'delivery-notes',component:DeliveryNotesComponent},
  {path:'material',component:MaterialComponent},
  {path:'quote',component:QoutesComponent},
  {path:'receipts',component:RecieptsComponent},
  { path: '', component: LandingPageComponent }, // landing page is the default
  { path: '**', redirectTo: '' },
];
