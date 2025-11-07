
import { CompanyStatus } from './types';

export const STATUS_OPTIONS = [
  CompanyStatus.Nouveau,
  CompanyStatus.Verifie,
  CompanyStatus.Contacte,
  CompanyStatus.Interesse,
];

export const STATUS_COLORS: { [key in CompanyStatus]: string } = {
  [CompanyStatus.Nouveau]: 'bg-gray-200 text-gray-800',
  [CompanyStatus.Verifie]: 'bg-blue-200 text-blue-800',
  [CompanyStatus.Contacte]: 'bg-purple-200 text-purple-800',
  [CompanyStatus.Interesse]: 'bg-green-200 text-green-800',
};
