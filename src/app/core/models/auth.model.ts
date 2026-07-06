import { RoleType } from './user.model';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: RoleType;
}
