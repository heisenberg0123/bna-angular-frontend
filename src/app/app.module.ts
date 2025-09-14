import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FooterComponent } from './FrontOffice/footer/footer.component';
import { AboutComponent } from './FrontOffice/about/about.component';
import { HomeComponent } from './FrontOffice/home/home.component';
import { ClientNavBarComponent } from './FrontOffice/client-nav-bar/client-nav-bar.component';
import { SolutionsComponent } from './FrontOffice/solutions/solutions.component';
import { OurClientsComponent } from './FrontOffice/our-clients/our-clients.component';
import { SigninComponent } from './Authentification/signin/signin.component';
import { SignupComponent } from './Authentification/signup/signup.component';
import { DashboardHomeComponent } from './BackOffice/dashboard-home/dashboard-home.component';
import { DashboardNavBarComponent } from './BackOffice/dashboard-nav-bar/dashboard-nav-bar.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { RessourceManagementComponent } from './BackOffice/Modules/Ressource Management/ressource-management/ressource-management.component';
import { LivrableManagementComponent } from './BackOffice/Modules/Livrable Management/livrable-management/livrable-management.component';
import { DashboardLayoutComponent } from './BackOffice/dashboard-layout/dashboard-layout.component';
import { ClientLayoutComponent } from './FrontOffice/client-layout/client-layout.component';
import { ResidentialProjectComponent } from './FrontOffice/residential-project/residential-project.component';
import { CommercialProjectComponent } from './FrontOffice/commercial-project/commercial-project.component';
import { InfrastructureProjectComponent } from './FrontOffice/infrastructure-project/infrastructure-project.component';
import { WelcomNewUserComponent } from './Authentification/welcom-new-user/welcom-new-user.component';
import { ForgotPasswordComponent } from './Authentification/forgot-password/forgot-password.component';
import { EmployeeListComponent } from './BackOffice/Modules/employee_management/employee-list/employee-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgChartsModule } from 'ng2-charts';
import { MaterialListComponent } from './BackOffice/Modules/materials-management/materials-list/materials-list.component';
import { TransactionListComponent } from './BackOffice/Modules/transaction-management/transaction-list/transaction-list.component';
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
import {MatButtonModule} from '@angular/material/button'
@NgModule({
  declarations: [
    AppComponent,
    FooterComponent,
    AboutComponent,
    HomeComponent,
    ClientNavBarComponent,
    SolutionsComponent,
    OurClientsComponent,
    SigninComponent,
    SignupComponent,
    DashboardHomeComponent,
    DashboardNavBarComponent,
    RessourceManagementComponent,
    LivrableManagementComponent,
    NotFoundComponent,
    DashboardLayoutComponent,
    ClientLayoutComponent,
    ResidentialProjectComponent,
    CommercialProjectComponent,
    InfrastructureProjectComponent,
    WelcomNewUserComponent,
    ForgotPasswordComponent,
    EmployeeListComponent,
    MaterialListComponent,
    TransactionListComponent,
    SuppliersListComponent,
    OrdersListComponent,
    ChatComponent,
    AddEmployeeComponent,
    UpdateEmployeeComponent,
    AddMaterialComponent,
    UpdateMaterialComponent,
    AddTransactionComponent,
    UpdateTransactionComponent,
    AddSupplierComponent,
    UpdateSupplierComponent,
    AddOrderComponent,
    UpdateOrderComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    FormsModule,
    NgChartsModule,
    CommonModule,
    MatButtonModule

  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
