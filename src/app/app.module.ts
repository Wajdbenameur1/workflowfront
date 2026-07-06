import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Auth
import { LoginComponent } from './auth/login/login.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';

// adminVerif (back)
import { AdminVerifDashboardComponent } from './back/adminVerif/dashboard/dashboard.component';
import { AdminVerifProfileComponent } from './back/adminVerif/profile/profile.component';
import { AddUserComponent } from './back/adminVerif/add-user/add-user.component';
import { UsersComponent } from './back/adminVerif/users/users.component';
import { UserDetailsComponent } from './back/adminVerif/user-details/user-details.component';

// adminApprob (back)
import { AdminApprobDashboardComponent } from './back/adminApprob/dashboard/dashboard.component';
import { AdminApprobProfileComponent } from './back/adminApprob/profile/profile.component';

// ProfileMetier (front)
import { ProfileMetierDashboardComponent } from './front/ProfileMetier/dashboard/dashboard.component';
import { ProfileMetierProfileComponent } from './front/ProfileMetier/profile/profile.component';

// ValidateurStructure (front)
import { ValidateurStructureDashboardComponent } from './front/ValidateurStructure/dashboard/dashboard.component';
import { ValidateurStructureProfileComponent } from './front/ValidateurStructure/profile/profile.component';

@NgModule({
  declarations: [
    AppComponent,
    // Auth
    LoginComponent,
    ForgotPasswordComponent,
    // adminVerif
    AdminVerifDashboardComponent,
    AdminVerifProfileComponent,
    AddUserComponent,
    UsersComponent,
    UserDetailsComponent,
    // adminApprob
    AdminApprobDashboardComponent,
    AdminApprobProfileComponent,
    // ProfileMetier
    ProfileMetierDashboardComponent,
    ProfileMetierProfileComponent,
    // ValidateurStructure
    ValidateurStructureDashboardComponent,
    ValidateurStructureProfileComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AppRoutingModule,
  ],
  providers: [provideHttpClient()],
  bootstrap: [AppComponent]
})
export class AppModule { }
