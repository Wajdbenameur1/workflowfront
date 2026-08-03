import { Component, OnInit } from '@angular/core';
import { AnomalyService, ClientAnomalyRecord, AnomalyAnalysisResponse, RendezVousRequest } from '../../../core/services/anomaly.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-anomalies-client',
  templateUrl: './anomalies-client.component.html',
  styleUrls: ['./anomalies-client.component.css']
})
export class AnomaliesClientComponent implements OnInit {
  sidebarOpen = false;
  isDarkTheme = false;
  user: any = null;

  loading = false;
  uploading = false;
  errorMsg = '';
  successMsg = '';

  analysisData: AnomalyAnalysisResponse | null = null;
  clients: ClientAnomalyRecord[] = [];
  filteredClients: ClientAnomalyRecord[] = [];

  // Search & Filters
  searchTerm = '';
  filterSeverity = 'ALL';
  showFavoritesOnly = false;

  // Favorites state
  favoriteClientIds: Set<number> = new Set<number>();

  // Appointments state
  scheduledRendezVous: RendezVousRequest[] = [];
  showRendezVousModal = false;
  selectedClientForRdv: ClientAnomalyRecord | null = null;
  rdvForm = {
    date: '',
    heure: '10:00',
    motif: 'Régularisation des anomalies du dossier client',
    type: 'EN_AGENCE',
    notes: ''
  };

  // Contact modal state
  showContactModal = false;
  selectedClientForContact: ClientAnomalyRecord | null = null;
  contactTab: 'mail' | 'phone' = 'mail';
  mailForm = {
    sujet: 'Attijari Bank - Mise à jour importante de votre dossier',
    message: ''
  };

  // Appointments history drawer
  showRdvDrawer = false;

  // Source tracking: DB, DEMO, EXCEL
  activeSource: 'DB' | 'DEMO' | 'EXCEL' = 'DB';

  constructor(
    private anomalyService: AnomalyService,
    public auth: AuthService,
    private notifService: NotificationService
  ) {}

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    this.loadFavorites();
    this.loadRendezVousHistory();
    this.loadDbAnomalies();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }

  /** Traitement et analyse des clients directement depuis la base de données PostgreSQL */
  loadDbAnomalies(): void {
    this.loading = true;
    this.errorMsg = '';
    this.anomalyService.getDbAnomalies().subscribe({
      next: (res) => {
        this.activeSource = 'DB';
        this.analysisData = res;
        this.clients = this.normalizeClientFields(res.clients || []);
        this.syncFavorites();
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des anomalies BDD:', err);
        this.loading = false;
        this.errorMsg = 'Impossible d\'analyser les clients de la base de données. Assurez-vous que le backend Spring Boot et l\'API FastAPI (port 8000) sont démarrés.';
      }
    });
  }

  loadDemoAnomalies(): void {
    this.loading = true;
    this.errorMsg = '';
    this.anomalyService.getDemoAnomalies().subscribe({
      next: (res) => {
        this.activeSource = 'DEMO';
        this.analysisData = res;
        this.clients = this.normalizeClientFields(res.clients || []);
        this.syncFavorites();
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement anomalies démo:', err);
        // Fallback local mock data in case backend is starting
        this.useFallbackDemoData();
        this.loading = false;
      }
    });
  }

  useFallbackDemoData(): void {
    const mockClients: ClientAnomalyRecord[] = [
      {
        ID: 101, Nom: 'Ben Ali', Prénom: 'Mohamed', prenom: 'Mohamed', CIN: 12345678,
        Email: 'mohamed.benali@gmail.com', Téléphone: '98123456', telephone: '98123456',
        Adresse: 'Avenue Habib Bourguiba, Tunis', Profession: 'Ingénieur',
        nb_anomalies: 1,
        anomalies_detail: [
          { Colonne: 'Profil global', Valeur: '-', Raison: 'Profil client atypique détecté par Isolation Forest (score: -0.12)' }
        ]
      },
      {
        ID: 102, Nom: 'Gharbi', Prénom: 'Sarra', prenom: 'Sarra', CIN: -99,
        Email: 'sarra.gharbi-invalid-mail', Téléphone: '55123', telephone: '55123',
        Adresse: 'xxxx', Profession: 'Architecte',
        nb_anomalies: 4,
        anomalies_detail: [
          { Colonne: 'CIN', Valeur: -99, Raison: 'CIN négatif (impossible)' },
          { Colonne: 'Email', Valeur: 'sarra.gharbi-invalid-mail', Raison: 'Format d\'email invalide' },
          { Colonne: 'Téléphone', Valeur: '55123', Raison: 'Numéro à 5 chiffres (8 attendus)' },
          { Colonne: 'Adresse', Valeur: 'xxxx', Raison: 'Adresse factice / placeholder' }
        ]
      },
      {
        ID: 103, Nom: 'Trabelsi', Prénom: 'Ahmed', prenom: 'Ahmed', CIN: 87654321,
        Email: 'ahmed.trabelsi@yahoo.fr', Téléphone: '71987654', telephone: '71987654',
        Adresse: 'n/a', Profession: '',
        nb_anomalies: 2,
        anomalies_detail: [
          { Colonne: 'Adresse', Valeur: 'n/a', Raison: 'Adresse factice / placeholder' },
          { Colonne: 'Profession', Valeur: '', Raison: 'Valeur manquante (Champ obligatoire)' }
        ]
      },
      {
        ID: 104, Nom: 'Meskini', Prénom: 'Amira', prenom: 'Amira', CIN: 12345678,
        Email: 'amira.m@outlook.com', Téléphone: '22446688', telephone: '22446688',
        Adresse: 'Les Berges du Lac, Tunis', Profession: 'Médecin',
        nb_anomalies: 1,
        anomalies_detail: [
          { Colonne: 'CIN', Valeur: 12345678, Raison: 'CIN en doublon (partagé avec un autre client ID 101)' }
        ]
      },
      {
        ID: 105, Nom: 'Jlassi', Prénom: 'Youssef', prenom: 'Youssef', CIN: 55443322,
        Email: '', Téléphone: '99000111', telephone: '99000111',
        Adresse: 'Avenue Hédi Chaker, Sfax', Profession: 'Commerçant',
        nb_anomalies: 2,
        anomalies_detail: [
          { Colonne: 'Email', Valeur: '', Raison: 'Champ obligatoire manquant' },
          { Colonne: 'Profil global', Valeur: '-', Raison: 'Atypie de segment détectée par Isolation Forest (score: -0.18)' }
        ]
      }
    ];

    this.analysisData = {
      nb_clients: mockClients.length,
      nb_clients_avec_anomalie: mockClients.length,
      nb_anomalies_total: mockClients.reduce((acc, c) => acc + c.nb_anomalies, 0),
      anomalies_par_colonne: { 'CIN': 2, 'Email': 2, 'Téléphone': 1, 'Adresse': 2, 'Profil global': 2 },
      clients: mockClients
    };
    this.clients = this.normalizeClientFields(mockClients);
    this.syncFavorites();
    this.applyFilters();
  }

  normalizeClientFields(list: ClientAnomalyRecord[]): ClientAnomalyRecord[] {
    list.forEach(c => {
      c.prenom = c.prenom || c['Prénom'] || c.Prénom || '';
      c.telephone = c.telephone || c['Téléphone'] || c.Téléphone || '';
    });
    return list;
  }

  loadFavorites(): void {
    const userId = this.user?.id || 1;
    this.anomalyService.getFavorisUtilisateur(userId).subscribe({
      next: (favs) => {
        this.favoriteClientIds = new Set(favs.map(f => f.clientId));
        this.syncFavorites();
        this.applyFilters();
      }
    });
  }

  loadRendezVousHistory(): void {
    this.anomalyService.tousLesRendezVous().subscribe({
      next: (list) => {
        this.scheduledRendezVous = list;
      }
    });
  }

  syncFavorites(): void {
    this.clients.forEach(c => {
      c.isFavorite = this.favoriteClientIds.has(c.ID);
    });
  }

  onFileUpload(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    this.uploading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.anomalyService.analyserFichier(file).subscribe({
      next: (res) => {
        this.activeSource = 'EXCEL';
        this.analysisData = res;
        this.clients = this.normalizeClientFields(res.clients || []);
        this.syncFavorites();
        this.applyFilters();
        this.uploading = false;
        this.successMsg = `Analyse terminée : ${res.nb_clients_avec_anomalie} clients avec anomalies détectés sur ${res.nb_clients} analysés.`;
      },
      error: (err) => {
        console.error('Erreur lors de l\'analyse du fichier:', err);
        this.uploading = false;
        this.errorMsg = 'Impossible d\'analyser le fichier. Assurez-vous qu\'il est au format Excel (.xlsx/.xls) avec une colonne "ID".';
      }
    });
  }

  applyFilters(): void {
    let result = [...this.clients];

    // Search term filter
    if (this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(c =>
        (c.Nom && c.Nom.toLowerCase().includes(term)) ||
        (c.Prénom && c.Prénom.toLowerCase().includes(term)) ||
        (c.Email && c.Email.toLowerCase().includes(term)) ||
        (c.Téléphone && c.Téléphone.toLowerCase().includes(term)) ||
        (c.CIN && c.CIN.toString().includes(term)) ||
        (c.ID && c.ID.toString().includes(term))
      );
    }

    // Severity filter
    if (this.filterSeverity === 'HIGH') {
      result = result.filter(c => c.nb_anomalies >= 3);
    } else if (this.filterSeverity === 'MEDIUM') {
      result = result.filter(c => c.nb_anomalies === 2);
    } else if (this.filterSeverity === 'LOW') {
      result = result.filter(c => c.nb_anomalies === 1);
    }

    // Favorites only
    if (this.showFavoritesOnly) {
      result = result.filter(c => c.isFavorite);
    }

    this.filteredClients = result;
  }

  // --- FEATURE 2: FAVORIS ---
  toggleFavorite(client: ClientAnomalyRecord, event?: Event): void {
    if (event) event.stopPropagation();

    const userId = this.user?.id || 1;
    client.isFavorite = !client.isFavorite;

    if (client.isFavorite) {
      this.favoriteClientIds.add(client.ID);
    } else {
      this.favoriteClientIds.delete(client.ID);
    }

    this.anomalyService.toggleFavori(userId, client.ID).subscribe({
      next: (res) => {
        client.isFavorite = res.isFavorite;
        if (client.isFavorite) {
          this.favoriteClientIds.add(client.ID);
        } else {
          this.favoriteClientIds.delete(client.ID);
        }
        this.applyFilters();
      }
    });
  }

  // --- FEATURE 1: RENDEZ-VOUS ---
  openRendezVousModal(client: ClientAnomalyRecord, event?: Event): void {
    if (event) event.stopPropagation();
    this.selectedClientForRdv = client;

    // Default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    this.rdvForm = {
      date: dateStr,
      heure: '10:00',
      motif: `Régularisation anomalies dossier (${client.nb_anomalies} anomalie(s))`,
      type: 'EN_AGENCE',
      notes: `Vérification du dossier client ID #${client.ID} (${client.Nom} ${client.Prénom}).`
    };

    this.showRendezVousModal = true;
  }

  closeRendezVousModal(): void {
    this.showRendezVousModal = false;
    this.selectedClientForRdv = null;
  }

  submitRendezVous(): void {
    if (!this.selectedClientForRdv || !this.rdvForm.date) return;

    const rdvData: RendezVousRequest = {
      clientId: this.selectedClientForRdv.ID,
      clientNom: this.selectedClientForRdv.Nom || '',
      clientPrenom: this.selectedClientForRdv.Prénom || '',
      clientEmail: this.selectedClientForRdv.Email || '',
      clientPhone: this.selectedClientForRdv.Téléphone || '',
      dateRendezVous: this.rdvForm.date,
      heureRendezVous: this.rdvForm.heure,
      motif: this.rdvForm.motif,
      typeRendezVous: this.rdvForm.type,
      notes: this.rdvForm.notes,
      createdBy: `${this.user?.prenom || 'Admin'} ${this.user?.nom || 'Approbateur'}`
    };

    this.anomalyService.creerRendezVous(rdvData).subscribe({
      next: (created) => {
        this.scheduledRendezVous.unshift(created);
        this.closeRendezVousModal();
        this.successMsg = `Rendez-vous planifié avec succès pour le client ${rdvData.clientNom} ${rdvData.clientPrenom} le ${rdvData.dateRendezVous} à ${rdvData.heureRendezVous}.`;
        setTimeout(() => this.successMsg = '', 6000);
      },
      error: (err) => {
        console.error('Erreur enregistrement rendez-vous:', err);
        // Fallback local save
        this.scheduledRendezVous.unshift(rdvData);
        this.closeRendezVousModal();
        this.successMsg = `Rendez-vous programmé le ${rdvData.dateRendezVous} à ${rdvData.heureRendezVous}.`;
        setTimeout(() => this.successMsg = '', 6000);
      }
    });
  }

  // --- FEATURE 3: CONTACTER CLIENT ---
  openContactModal(client: ClientAnomalyRecord, event?: Event): void {
    if (event) event.stopPropagation();
    this.selectedClientForContact = client;
    this.contactTab = 'mail';

    const anomalieSummary = client.anomalies_detail
      ? client.anomalies_detail.map(a => `- ${a.Colonne}: ${a.Raison}`).join('\n')
      : 'Vérification de vos coordonnées personnelles.';

    this.mailForm = {
      sujet: `Attijari Bank - Mise à jour importante de votre dossier client #${client.ID}`,
      message: `Bonjour ${client.Nom || ''} ${client.Prénom || ''},\n\nDans le cadre de l'actualisation réglementaire de vos informations chez Attijari Bank, nous avons constaté des éléments à mettre à jour sur votre dossier :\n${anomalieSummary}\n\nMerci de contacter votre conseiller ou de vous présenter à votre agence muni(e) de vos pièces justificatives.\n\nCordialement,\nService Approbation Attijari Bank.`
    };

    this.showContactModal = true;
  }

  closeContactModal(): void {
    this.showContactModal = false;
    this.selectedClientForContact = null;
  }

  sendEmail(): void {
    if (!this.selectedClientForContact?.Email) return;
    
    // Envoyer l'email automatiquement via le backend
    this.anomalyService.sendEmail(
      this.selectedClientForContact.Email,
      this.mailForm.sujet,
      this.mailForm.message
    ).subscribe({
      next: (response) => {
        this.successMsg = `E-mail envoyé avec succès à ${this.selectedClientForContact!.Nom} ${this.selectedClientForContact!.Prénom}.`;
        this.closeContactModal();
        setTimeout(() => this.successMsg = '', 5000);
      },
      error: (err) => {
        console.error('Erreur lors de l\'envoi de l\'email:', err);
        this.errorMsg = 'Erreur lors de l\'envoi de l\'email. Vérifiez la configuration SMTP.';
        setTimeout(() => this.errorMsg = '', 5000);
      }
    });
  }

  callPhone(): void {
    if (!this.selectedClientForContact?.Téléphone) return;
    window.location.href = `tel:${this.selectedClientForContact.Téléphone}`;
  }

  hasRendezVous(clientId: number): boolean {
    return this.scheduledRendezVous.some(r => r.clientId === clientId && r.status !== 'ANNULE');
  }

  getRendezVousCountForClient(clientId: number): number {
    return this.scheduledRendezVous.filter(r => r.clientId === clientId && r.status !== 'ANNULE').length;
  }

  getBadgeClass(nbAnomalies: number): string {
    if (nbAnomalies >= 3) return 'badge-danger';
    if (nbAnomalies === 2) return 'badge-warning';
    return 'badge-info';
  }
}
