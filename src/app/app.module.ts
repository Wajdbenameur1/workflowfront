import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { CountStatusPipe } from './core/pipes/count-status.pipe';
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
import { UsersListVerifComponent } from './back/adminVerif/users-list/users-list.component';
import { AdminVerifValidationDemandesComponent } from './back/adminVerif/validation-demandes/validation-demandes.component';
import { MesDemandesVerifComponent } from './back/adminVerif/mes-demandes/mes-demandes-verif.component';

// adminApprob (back)
import { AdminApprobDashboardComponent } from './back/adminApprob/dashboard/dashboard.component';
import { AdminApprobProfileComponent } from './back/adminApprob/profile/profile.component';
import { UsersListApprobComponent } from './back/adminApprob/users-list/users-list.component';
import { AdminApprobValidationDemandesComponent } from './back/adminApprob/validation-demandes/validation-demandes.component';
import { MesDemandesApprobComponent } from './back/adminApprob/mes-demandes/mes-demandes-approb.component';
import { AddUserApprobComponent } from './back/adminApprob/add-user/add-user-approb.component';
import { AnomaliesClientComponent } from './back/adminApprob/anomalies/anomalies-client.component';
import { CalendrierRdvComponent } from './back/adminApprob/calendrier-rdv/calendrier-rdv.component';
import { StatsAnomaliesComponent } from './back/adminApprob/stats-anomalies/stats-anomalies.component';

// Shared back
import { GestionUsersComponent } from './back/shared/gestion-users/gestion-users.component';

// ProfileMetier (front)
import { ProfileMetierDashboardComponent } from './front/ProfileMetier/dashboard/dashboard.component';
import { ProfileMetierProfileComponent } from './front/ProfileMetier/profile/profile.component';

// ValidateurStructure (front)
import { ValidateurStructureDashboardComponent } from './front/ValidateurStructure/dashboard/dashboard.component';
import { ValidateurStructureProfileComponent } from './front/ValidateurStructure/profile/profile.component';
import { NouvelleDemandVsComponent } from './front/ValidateurStructure/nouvelle-demande/nouvelle-demande-vs.component';
import { MesDemandesVsComponent } from './front/ValidateurStructure/mes-demandes/mes-demandes-vs.component';
import { ValidationDemandesComponent } from './front/ValidateurStructure/validation-demandes/validation-demandes.component';

// Shared front
import { NouvelleDemandComponent } from './front/shared/nouvelle-demande/nouvelle-demande.component';
import { MesDemandesComponent } from './front/shared/mes-demandes/mes-demandes.component';
import { StatsDemandesComponent } from './front/shared/stats-demandes/stats-demandes.component';
import { NouvelleDemandePmComponent } from './front/ProfileMetier/nouvelle-demande/nouvelle-demande-pm.component';
import { MesDemandesPmComponent } from './front/ProfileMetier/mes-demandes/mes-demandes-pm.component';
import { ChatbotComponent } from './shared/chatbot/chatbot.component';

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
    UsersListVerifComponent,
    AdminVerifValidationDemandesComponent,
    MesDemandesVerifComponent,
    // adminApprob
    AdminApprobDashboardComponent,
    AdminApprobProfileComponent,
    UsersListApprobComponent,
    AdminApprobValidationDemandesComponent,
    MesDemandesApprobComponent,
    AddUserApprobComponent,
    AnomaliesClientComponent,
    CalendrierRdvComponent,
    StatsAnomaliesComponent,
    // Shared back
    GestionUsersComponent,
    // ProfileMetier
    ProfileMetierDashboardComponent,
    ProfileMetierProfileComponent,
    // ValidateurStructure
    ValidateurStructureDashboardComponent,
    ValidateurStructureProfileComponent,
    NouvelleDemandVsComponent,
    MesDemandesVsComponent,
    ValidationDemandesComponent,
    // ProfileMetier nouvelle demande
    NouvelleDemandePmComponent,
    MesDemandesPmComponent,
    // Shared
    NouvelleDemandComponent,
    MesDemandesComponent,
    StatsDemandesComponent,
    ChatbotComponent,
    // Pipes
    CountStatusPipe,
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
