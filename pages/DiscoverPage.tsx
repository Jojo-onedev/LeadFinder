import React, { useState } from 'react';
import Button from '../components/ui/Button';
import { Search, Plus, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { findLeads, FoundLead } from '../services/leadFinder';
import { useAppContext } from '../hooks/useAppContext';
import { Company, CompanyStatus } from '../types';

const DiscoverPage: React.FC = () => {
    const { dispatch } = useAppContext();
    const [industry, setIndustry] = useState('');
    const [city, setCity] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<FoundLead[]>([]);
    const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleSearch = async () => {
        if (!industry || !city) {
            setError('Veuillez renseigner un secteur et une ville.');
            return;
        }
        setIsLoading(true);
        setError('');
        setSuccessMessage('');
        setResults([]);
        setSelectedEmails(new Set());
        try {
            const foundLeads = await findLeads(industry, city);
            setResults(foundLeads);
        } catch (err) {
            setError("Une erreur est survenue lors de la recherche.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allEmails = new Set(results.map(r => r.email));
            setSelectedEmails(allEmails);
        } else {
            setSelectedEmails(new Set());
        }
    };
    
    const handleSelectOne = (email: string) => {
        const newSelection = new Set(selectedEmails);
        if (newSelection.has(email)) {
            newSelection.delete(email);
        } else {
            newSelection.add(email);
        }
        setSelectedEmails(newSelection);
    };

    const handleAddSelected = () => {
        const leadsToAdd: Company[] = results
            .filter(r => selectedEmails.has(r.email))
            .map((lead, index) => ({
                ...lead,
                id: `discovered-${Date.now()}-${index}`,
                hasWebsite: false,
                status: CompanyStatus.Nouveau,
            }));
        
        if (leadsToAdd.length > 0) {
            dispatch({ type: 'ADD_COMPANIES', payload: leadsToAdd });
            setSuccessMessage(`${leadsToAdd.length} prospect(s) ajouté(s) avec succès !`);
            setResults([]);
            setSelectedEmails(new Set());
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Découverte de Leads</h2>
            <p className="text-gray-600 mb-6">Trouvez de nouvelles entreprises sans site web à contacter.</p>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-1">
                        <label htmlFor="industry" className="block text-sm font-medium text-gray-700">Secteur d'activité</label>
                        <input 
                            type="text" 
                            id="industry"
                            value={industry}
                            onChange={(e) => setIndustry(e.target.value)}
                            placeholder="Ex: Plomberie, Restaurant..."
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700">Ville</label>
                        <input 
                            type="text" 
                            id="city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="Ex: Paris, Lyon..."
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div className="md:col-span-1">
                        <Button onClick={handleSearch} disabled={isLoading} className="w-full justify-center" icon={isLoading ? <Loader2 className="animate-spin" size={16}/> : <Search size={16}/>}>
                           {isLoading ? 'Recherche...' : 'Rechercher'}
                        </Button>
                    </div>
                </div>
                 {error && (
                    <div className="mt-4 flex items-center gap-2 p-3 text-sm text-red-700 bg-red-100 rounded-lg">
                        <AlertTriangle size={20} />
                        <p>{error}</p>
                    </div>
                )}
            </div>
            
            {(successMessage || results.length > 0 || isLoading) && (
                <div className="mt-8 bg-white shadow-md rounded-lg overflow-hidden">
                    <div className="p-4 flex justify-between items-center border-b">
                        <h3 className="text-lg font-semibold">
                            {isLoading ? 'Recherche en cours...' : `${results.length} résultat(s) trouvé(s)`}
                        </h3>
                        <Button 
                            onClick={handleAddSelected} 
                            disabled={selectedEmails.size === 0}
                            icon={<Plus size={16} />}
                        >
                            Ajouter la sélection ({selectedEmails.size})
                        </Button>
                    </div>
                    
                    {successMessage && (
                        <div className="m-4 flex items-center gap-2 p-3 text-sm text-green-700 bg-green-100 rounded-lg">
                            <CheckCircle size={20} />
                            <p>{successMessage}</p>
                        </div>
                    )}
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                             <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="p-4">
                                        <input 
                                            type="checkbox" 
                                            className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                            onChange={handleSelectAll}
                                            checked={results.length > 0 && selectedEmails.size === results.length}
                                        />
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entreprise</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ville</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {results.map((lead) => (
                                    <tr key={lead.email}>
                                        <td className="p-4">
                                            <input 
                                                type="checkbox"
                                                className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                                checked={selectedEmails.has(lead.email)}
                                                onChange={() => handleSelectOne(lead.email)}
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lead.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lead.city}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {results.length === 0 && !isLoading && !successMessage && (
                            <div className="text-center py-12 text-gray-500">
                                <p>Aucun prospect trouvé pour cette recherche.</p>
                                <p className="text-sm">Essayez d'autres critères.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiscoverPage;
