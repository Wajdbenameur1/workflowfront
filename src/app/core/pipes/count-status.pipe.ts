import { Pipe, PipeTransform } from '@angular/core';
import { DemandeDto } from '../models/demande.model';

@Pipe({ name: 'countStatus' })
export class CountStatusPipe implements PipeTransform {
  transform(demandes: DemandeDto[], status: string | string[]): number {
    const statuses = Array.isArray(status) ? status : [status];
    return demandes.filter(d => statuses.includes(d.status)).length;
  }
}
