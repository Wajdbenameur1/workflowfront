import { Pipe, PipeTransform } from '@angular/core';
import { DemandeDto } from '../models/demande.model';

@Pipe({ name: 'countStatus' })
export class CountStatusPipe implements PipeTransform {
  transform(demandes: DemandeDto[], status: string): number {
    return demandes.filter(d => d.status === status).length;
  }
}
