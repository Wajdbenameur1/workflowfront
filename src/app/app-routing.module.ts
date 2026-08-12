import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './auth/login/login.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';

import { AdminVerifDashboardComponent } from './back/adminVerif/dashboard/dashboard.component';
import { AdminVerifProfileComponent } from './back/adminVerif/profile/profile.component';
import { AddUserComponent } from './back/adminVerif/add-user/add-user.component';
import { UsersComponent } from './back/adminVerif/users/users.component';
import { UserDetailsComponent } from './back/adminVerif/user-details/user-details.component';
import { AdminVerifValidationDemandesComponent } from './back/adminVerif/validation-demandes/validation-demandes.component';
import { MesDemandesVerifComponent } from './back/adminVerif/mes-demandes/mes-demandes-verif.component';

import { AdminApprobDashboardComponent } from './back/adminApprob/dashboard/dashboard.component';
import { AdminApprobProfileComponent } from './back/adminApprob/profile/profile.component';
import { UsersListApprobComponent } from './back/adminApprob/users-list/users-list.component';
import { AdminApprobValidationDemandesComponent } from './back/adminApprob/validation-demandes/validation-demandes.component';
import { MesDemandesApprobComponent } from './back/adminApprob/mes-demandes/mes-demandes-approb.component';
import { AddUserApprobComponent } from './back/adminApprob/add-user/add-user-approb.component';
import { AnomaliesClientComponent } from './back/adminApprob/anomalies/anomalies-client.component';
import { CalendrierRdvComponent } from './back/adminApprob/calendrier-rdv/calendrier-rdv.component';
import { StatsAnomaliesComponent } from './back/adminApprob/stats-anomalies/stats-anomalies.component';
import { UsersListVerifComponent } from './back/adminVerif/users-list/users-list.component';

import { ProfileMetierDashboardComponent } from './front/ProfileMetier/dashboard/dashboard.component';
import { ProfileMetierProfileComponent } from './front/ProfileMetier/profile/profile.component';
import { NouvelleDemandePmComponent } from './front/ProfileMetier/nouvelle-demande/nouvelle-demande-pm.component';
import { MesDemandesPmComponent } from './front/ProfileMetier/mes-demandes/mes-demandes-pm.component';
import { StatsDemandesComponent } from './front/shared/stats-demandes/stats-demandes.component';

import { ValidateurStructureDashboardComponent } from './front/ValidateurStructure/dashboard/dashboard.component';
import { ValidateurStructureProfileComponent } from './front/ValidateurStructure/profile/profile.component';
import { NouvelleDemandVsComponent } from './front/ValidateurStructure/nouvelle-demande/nouvelle-demande-vs.component';
import { MesDemandesVsComponent } from './front/ValidateurStructure/mes-demandes/mes-demandes-vs.component';
import { ValidationDemandesComponent } from './front/ValidateurStructure/validation-demandes/validation-demandes.component';

import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },

  // ── Admin Vérificateur ──────────────────────────────────────────
  {
    path: 'adminVerif',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN_VERIFICATEUR'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',            component: AdminVerifDashboardComponent },
      { path: 'profile',              component: AdminVerifProfileComponent },
      { path: 'add-user',             component: AddUserComponent },
      { path: 'users',                component: UsersListVerifComponent },
      { path: 'users/:id',            component: UserDetailsComponent },
      { path: 'validation-demandes',  component: AdminVerifValidationDemandesComponent },
      { path: 'mes-demandes',         component: MesDemandesVerifComponent },
    ]
  },

  // ── Admin Approbateur ───────────────────────────────────────────
  {
    path: 'adminApprob',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN_APPROBATEUR'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',           component: AdminApprobDashboardComponent },
      { path: 'anomalies',           component: AnomaliesClientComponent },
      { path: 'calendrier',          component: CalendrierRdvComponent },
      { path: 'stats-anomalies',     component: StatsAnomaliesComponent },
      { path: 'profile',             component: AdminApprobProfileComponent },
      { path: 'users',               component: UsersListApprobComponent },
      { path: 'validation-demandes', component: AdminApprobValidationDemandesComponent },
      { path: 'mes-demandes',        component: MesDemandesApprobComponent },
      { path: 'add-user',            component: AddUserApprobComponent },
    ]
  },

  // ── Profil Métier ───────────────────────────────────────────────
  {
    path: 'profilMetier',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['PROFIL_METIER'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',        component: ProfileMetierDashboardComponent },
      { path: 'profile',          component: ProfileMetierProfileComponent },
      { path: 'nouvelle-demande', component: NouvelleDemandePmComponent },
      { path: 'mes-demandes',     component: MesDemandesPmComponent },
      { path: 'statistiques',     component: StatsDemandesComponent },
    ]
  },

  // ── Validateur Structure ────────────────────────────────────────
  {
    path: 'validateurStructure',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['VALIDATEUR_STRUCTURE'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',             component: ValidateurStructureDashboardComponent },
      { path: 'profile',               component: ValidateurStructureProfileComponent },
      { path: 'nouvelle-demande',      component: NouvelleDemandVsComponent },
      { path: 'mes-demandes',          component: MesDemandesVsComponent },
      { path: 'validation-demandes',   component: ValidationDemandesComponent },
      { path: 'statistiques',          component: StatsDemandesComponent },
    ]
  },

  { path: '**', redirectTo: 'login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
