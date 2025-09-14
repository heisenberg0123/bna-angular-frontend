import { Component, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotFoundComponent } from './not-found/not-found.component';
import { HomeComponent } from './FrontOffice/home/home.component';
import { SigninComponent } from './Authentification/signin/signin.component';
import { SignupComponent } from './Authentification/signup/signup.component';
import { DashboardHomeComponent } from './BackOffice/dashboard-home/dashboard-home.component';
import { LivrableManagementComponent } from './BackOffice/Modules/Livrable Management/livrable-management/livrable-management.component';
import { RessourceManagementComponent } from './BackOffice/Modules/Ressource Management/ressource-management/ressource-management.component';
import { AboutComponent } from './FrontOffice/about/about.component';
import { SolutionsComponent } from './FrontOffice/solutions/solutions.component';
import { OurClientsComponent } from './FrontOffice/our-clients/our-clients.component';
import { ClientLayoutComponent } from './FrontOffice/client-layout/client-layout.component';
import { DashboardLayoutComponent } from './BackOffice/dashboard-layout/dashboard-layout.component';
import { InfrastructureProjectComponent } from './FrontOffice/infrastructure-project/infrastructure-project.component';
import { ResidentialProjectComponent } from './FrontOffice/residential-project/residential-project.component';
import { CommercialProjectComponent } from './FrontOffice/commercial-project/commercial-project.component';
import { WelcomNewUserComponent } from './Authentification/welcom-new-user/welcom-new-user.component';
import { ForgotPasswordComponent } from './Authentification/forgot-password/forgot-password.component';
import { EmployeeListComponent } from './BackOffice/Modules/employee_management/employee-list/employee-list.component';
import { ReportsListComponent } from './BackOffice/Modules/employee_management/reports-list/reports-list.component';
import { MaterialListComponent } from './BackOffice/Modules/materials-management/materials-list/materials-list.component';
import { TransactionListComponent } from './BackOffice/Modules/transaction-management/transaction-list/transaction-list.component';
import { authGuard } from './auth.guard';
import { SuppliersListComponent } from './BackOffice/Modules/Suppliers-management/suppliers-list/suppliers-list.component';
import { OrdersListComponent } from './BackOffice/Modules/Orders-management/orders-list/orders-list.component';
import { ChatComponent } from './BackOffice/Modules/chat/chat/chat.component';
import { AddEmployeeComponent } from './BackOffice/Modules/employee_management/add-employee/add-employee.component';
import { UpdateEmployeeComponent } from './BackOffice/Modules/employee_management/update-employee/update-employee.component';
import { AddMaterialComponent } from './BackOffice/Modules/materials-management/add-material/add-material.component';
import { UpdateMaterialComponent } from './BackOffice/Modules/materials-management/update-material/update-material.component';
import { AddTransactionComponent } from './BackOffice/Modules/transaction-management/add-transaction/add-transaction.component';
import { UpdateTransactionComponent } from './BackOffice/Modules/transaction-management/update-transaction/update-transaction.component';
import { AddSupplierComponent } from './BackOffice/Modules/Suppliers-management/add-supplier/add-supplier.component';
import { UpdateSupplierComponent } from './BackOffice/Modules/Suppliers-management/update-supplier/update-supplier.component';

import { AddOrderComponent } from './BackOffice/Modules/Orders-management/add-order/add-order.component';
import { UpdateOrderComponent } from './BackOffice/Modules/Orders-management/update-order/update-order.component';



const routes: Routes = [
 // Default Redirect to Client Home
 { path: '', redirectTo: '/signin', pathMatch: 'full' },

 // FrontOffice Layout
 {
   path: 'client',
   component: ClientLayoutComponent,
   canActivate: [authGuard],
   children: [
     { path: '', component: HomeComponent },
     { path: 'about', component: AboutComponent },
     { path: 'solutions', component: SolutionsComponent },
     { path: 'projects', component: OurClientsComponent },
     { path: 'projects/infrastructureProject', component: InfrastructureProjectComponent },
     { path: 'projects/residentialProject', component: ResidentialProjectComponent },
     { path: 'projects/commercialProject', component: CommercialProjectComponent },
   ],
 },

 // Authentication
 { path: 'signin', component: SigninComponent },
 { path: 'welcome', component: WelcomNewUserComponent },
 { path: 'forgotPassword', component: ForgotPasswordComponent },

 // BackOffice Layout (Dashboard)
 {
   path: 'dashboard',
   component: DashboardLayoutComponent,
   canActivate: [authGuard],
   children: [
     { path: '', component: DashboardHomeComponent },
     { path: 'livrable/tache-management', component: LivrableManagementComponent },
     { path: 'ressource/ressource-management', component: RessourceManagementComponent },
     { path: 'employee/employee-list', component: EmployeeListComponent },
     { path: 'employee/reports-list', component: ReportsListComponent },
     {path:'material/material-list', component:MaterialListComponent},
      { path: 'signup', component: SignupComponent },

     {path:'transaction/transaction-list' , component:TransactionListComponent},
     {path:"supplier/suppliers-list", component: SuppliersListComponent},
     {path:"order/orders-list",component: OrdersListComponent},
     {path:"chat", component: ChatComponent},
     {path:"employee/add-employee",component: AddEmployeeComponent},
     {path:"employee/update-employee/:id",component:UpdateEmployeeComponent},
     {path:"material/add-material",component:AddMaterialComponent},
          {path:"material/update-material/:id",component:UpdateMaterialComponent},
          {path:"transaction/add-transaction",component:AddTransactionComponent},
          {path:"transaction/update-transaction/:id",component:UpdateTransactionComponent},
     {path:"supplier/add-supplier",component:AddSupplierComponent},
          {path:"supplier/update-supplier/:id",component:UpdateSupplierComponent},
               {path:"order/add-order",component:AddOrderComponent},
          {path:"order/update-order/:id",component:UpdateOrderComponent},
   ],
 },

 // Not Found Page
 { path: '**', component: SigninComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top',
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
