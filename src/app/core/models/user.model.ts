export type RoleType =
  | 'ADMIN_VERIFICATEUR'
  | 'ADMIN_APPROBATEUR'
  | 'PROFIL_METIER'
  | 'VALIDATEUR_STRUCTURE';

export interface User {
  id: number;
  nom: string;
  prenom: string;
  post: string;
  email: string;
  role: RoleType;
  profilsMetierIds: number[];
}

export interface CreateUserRequest {
  nom: string;
  prenom: string;
  post: string;
  email: string;
  password: string;
  role: RoleType;
  profilsMetierIds: number[];
}
