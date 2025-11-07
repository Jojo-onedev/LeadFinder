
export enum CompanyStatus {
  Nouveau = 'Nouveau',
  Verifie = 'Vérifié',
  Contacte = 'Contacté',
  Interesse = 'Intéressé',
}

export interface Company {
  id: string;
  name: string;
  email: string;
  city: string;
  industry: string;
  hasWebsite: boolean | null;
  status: CompanyStatus;
}

export interface EmailTemplate {
  id: string;
  title: string;
  content: string;
}

export interface ContactLog {
  id: string;
  companyId: string;
  companyName: string;
  templateId: string;
  sentAt: Date;
}
