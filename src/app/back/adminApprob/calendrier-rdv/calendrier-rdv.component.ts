import { Component, OnInit } from '@angular/core';
import { AnomalyService, RendezVousRequest } from '../../../core/services/anomaly.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-calendrier-rdv',
  templateUrl: './calendrier-rdv.component.html',
  styleUrls: ['./calendrier-rdv.component.css']
})
export class CalendrierRdvComponent implements OnInit {
  sidebarOpen = false;
  isDarkTheme = false;
  user: any = null;

  rendezVous: RendezVousRequest[] = [];
  loading = false;

  today = new Date();
  currentYear = this.today.getFullYear();
  currentMonth = this.today.getMonth(); // 0-indexed

  calendarDays: { date: Date | null; rdvs: RendezVousRequest[] }[] = [];

  selectedDayRdvs: RendezVousRequest[] = [];
  selectedDate: Date | null = null;

  readonly MONTHS = [
    'Janvier','Février','Mars','Avril','Mai','Juin',
    'Juillet','Août','Septembre','Octobre','Novembre','Décembre'
  ];
  readonly DAYS = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

  filterStatus: string = 'ALL';

  constructor(private anomalyService: AnomalyService, public auth: AuthService) {}

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    this.loadRdv();
  }

  loadRdv(): void {
    this.loading = true;
    this.anomalyService.tousLesRendezVous().subscribe({
      next: (rdvs) => {
        this.rendezVous = rdvs;
        this.buildCalendar();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  buildCalendar(): void {
    const year = this.currentYear;
    const month = this.currentMonth;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday=0 offset
    let startOffset = firstDay.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    this.calendarDays = [];
    for (let i = 0; i < startOffset; i++) this.calendarDays.push({ date: null, rdvs: [] });

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const date = new Date(year, month, d);
      const dateStr = this.toDateStr(date);
      const rdvs = this.filteredRdvs.filter(r => r.dateRendezVous === dateStr);
      this.calendarDays.push({ date, rdvs });
    }

    // Refresh selected day
    if (this.selectedDate) {
      const ds = this.toDateStr(this.selectedDate);
      this.selectedDayRdvs = this.filteredRdvs.filter(r => r.dateRendezVous === ds);
    }
  }

  get filteredRdvs(): RendezVousRequest[] {
    if (this.filterStatus === 'ALL') return this.rendezVous;
    return this.rendezVous.filter(r => (r.status || 'PLANIFIE') === this.filterStatus);
  }

  prevMonth(): void {
    if (this.currentMonth === 0) { this.currentMonth = 11; this.currentYear--; }
    else this.currentMonth--;
    this.buildCalendar();
  }

  nextMonth(): void {
    if (this.currentMonth === 11) { this.currentMonth = 0; this.currentYear++; }
    else this.currentMonth++;
    this.buildCalendar();
  }

  selectDay(day: { date: Date | null; rdvs: RendezVousRequest[] }): void {
    if (!day.date) return;
    this.selectedDate = day.date;
    this.selectedDayRdvs = day.rdvs;
  }

  isToday(date: Date | null): boolean {
    if (!date) return false;
    return date.toDateString() === this.today.toDateString();
  }

  isSelected(date: Date | null): boolean {
    if (!date || !this.selectedDate) return false;
    return date.toDateString() === this.selectedDate.toDateString();
  }

  toDateStr(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  get rdvCount(): number { return this.rendezVous.length; }
  get rdvThisMonth(): number {
    return this.rendezVous.filter(r => {
      const d = new Date(r.dateRendezVous);
      return d.getMonth() === this.currentMonth && d.getFullYear() === this.currentYear;
    }).length;
  }
  get rdvAVenir(): number {
    const now = this.toDateStr(this.today);
    return this.rendezVous.filter(r => r.dateRendezVous >= now && (r.status || 'PLANIFIE') !== 'ANNULE').length;
  }
  get rdvAnnules(): number {
    return this.rendezVous.filter(r => r.status === 'ANNULE').length;
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      'EN_AGENCE': 'En agence',
      'TELEPHONIQUE': 'Téléphonique',
      'VISIO': 'Visioconférence'
    };
    return map[type] || type;
  }

  typeIcon(type: string): string {
    const map: Record<string, string> = {
      'EN_AGENCE': 'bi-building',
      'TELEPHONIQUE': 'bi-telephone',
      'VISIO': 'bi-camera-video'
    };
    return map[type] || 'bi-calendar';
  }

  statusClass(rdv: RendezVousRequest): string {
    const s = rdv.status || 'PLANIFIE';
    if (s === 'ANNULE') return 'badge bg-danger';
    const d = rdv.dateRendezVous;
    if (d < this.toDateStr(this.today)) return 'badge bg-secondary';
    return 'badge bg-success';
  }

  statusLabel(rdv: RendezVousRequest): string {
    const s = rdv.status || 'PLANIFIE';
    if (s === 'ANNULE') return 'Annulé';
    const d = rdv.dateRendezVous;
    if (d < this.toDateStr(this.today)) return 'Passé';
    return 'Planifié';
  }

  annulerRdv(rdv: RendezVousRequest): void {
    if (!rdv.id) return;
    this.anomalyService.annulerRendezVous(rdv.id).subscribe({
      next: () => { rdv.status = 'ANNULE'; this.buildCalendar(); },
      error: () => {}
    });
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar(): void { this.sidebarOpen = false; }
  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }
}
