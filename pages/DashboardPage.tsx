// Fix: This file was corrupted. Recreated the component from scratch based on application context.
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { Company, CompanyStatus } from '../types';
import { verifyWebsiteExists } from '../services/websiteVerifier';
import { STATUS_OPTIONS, STATUS_COLORS } from '../constants';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import SendEmailModal from '../components/dashboard/SendEmailModal';
import BulkSendEmailModal from '../components/dashboard/BulkSendEmailModal';
import HistoryModal from '../components/dashboard/HistoryModal';
import { Mail, HelpCircle, History, MailPlus, Loader2 } from 'lucide-react';

const DashboardPage: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [verifyingIds, setVerifyingIds] = useState<Set<string>>(new Set());
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [isSendEmailModalOpen, setIsSendEmailModalOpen] = useState(false);
    const [isBulkSendModalOpen, setIsBulkSendModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<CompanyStatus | 'all'>('all');

    const handleVerifyWebsite = async (company: Company) => {
        setVerifyingIds(prev => new Set(prev).add(company.id));
        try {
            const hasWebsite = await verifyWebsiteExists(company.name);
            dispatch({ type: 'UPDATE_COMPANY', payload: { ...company, hasWebsite } });
        } catch (error) {
            console.error("Failed to verify website", error);
        } finally {
            setVerifyingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(company.id);
                return newSet;
            });
        }
    };

    const handleOpenSendEmail = (company: Company) => {
        setSelectedCompany(company);
        setIsSendEmailModalOpen(true);
    };

    const companiesWithoutWebsite = useMemo(() => {
        return state.companies.filter(c => c.hasWebsite === false);
    }, [state.companies]);

    const filteredCompanies = useMemo(() => {
        if (statusFilter === 'all') {
            return state.companies;
        }
        return state.companies.filter(c => c.status === statusFilter);
    }, [state.companies, statusFilter]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
                <div className="flex gap-2">
                    <Button onClick={() => setIsHistoryModalOpen(true)} variant="secondary" icon={<History size={16} />}>
                        Historique
                    </Button>
                    <Button onClick={() => setIsBulkSendModalOpen(true)} disabled={companiesWithoutWebsite.length === 0} icon={<MailPlus size={16} />}>
                        Contacter les leads
                    </Button>
                </div>
            </div>

            <div className="mb-4">
                <label htmlFor="status-filter" className="sr-only">Filtrer par statut</label>
                <select
                    id="status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as CompanyStatus | 'all')}
                    className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full max-w-xs p-2.5"
                >
                    <option value="all">Tous les statuts</option>
                    {STATUS_OPTIONS.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entreprise</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ville</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Site Web</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredCompanies.length > 0 ? (
                                filteredCompanies.map((company) => (
                                <tr key={company.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{company.name}</div>
                                        <div className="text-sm text-gray-500">{company.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{company.city}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {company.hasWebsite === null ? (
                                            <Button
                                                variant="secondary"
                                                onClick={() => handleVerifyWebsite(company)}
                                                disabled={verifyingIds.has(company.id)}
                                                icon={verifyingIds.has(company.id) ? <Loader2 size={16} className="animate-spin" /> : <HelpCircle size={16}/>}
                                            >
                                                {verifyingIds.has(company.id) ? 'Vérification...' : 'Vérifier'}
                                            </Button>
                                        ) : company.hasWebsite ? (
                                            <span className="text-green-600 font-semibold">Oui</span>
                                        ) : (
                                            <span className="text-red-600 font-semibold">Non</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge colorClasses={STATUS_COLORS[company.status]}>{company.status}</Badge>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <Button
                                            onClick={() => handleOpenSendEmail(company)}
                                            disabled={company.hasWebsite === true || company.hasWebsite === null}
                                            icon={<Mail size={16} />}
                                        >
                                            Contacter
                                        </Button>
                                    </td>
                                </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        Aucune entreprise ne correspond à vos filtres.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedCompany && (
                <SendEmailModal
                    isOpen={isSendEmailModalOpen}
                    onClose={() => setIsSendEmailModalOpen(false)}
                    company={selectedCompany}
                />
            )}
            <BulkSendEmailModal
                isOpen={isBulkSendModalOpen}
                onClose={() => setIsBulkSendModalOpen(false)}
                companies={companiesWithoutWebsite}
            />
            <HistoryModal
                isOpen={isHistoryModalOpen}
                onClose={() => setIsHistoryModalOpen(false)}
            />
        </div>
    );
};

export default DashboardPage;
