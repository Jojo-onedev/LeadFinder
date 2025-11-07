
import React, { useState } from 'react';
import { parseCsv } from '../services/csvParser';
import { useAppContext } from '../hooks/useAppContext';
import Button from '../components/ui/Button';
import { UploadCloud, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ImportPage: React.FC = () => {
  const { dispatch } = useAppContext();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setSuccessMessage('');
    }
  };

  const handleImport = () => {
    if (!file) {
      setError('Veuillez sélectionner un fichier.');
      return;
    }

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const companies = parseCsv(content);
        dispatch({ type: 'ADD_COMPANIES', payload: companies });
        setSuccessMessage(`${companies.length} entreprises importées avec succès ! Vous allez être redirigé.`);
        setTimeout(() => navigate('/'), 2000);
      } catch (err) {
        if(err instanceof Error) setError(err.message);
        else setError("Une erreur inconnue est survenue lors du parsage.");
      } finally {
        setIsImporting(false);
      }
    };
    reader.onerror = () => {
        setError('Erreur lors de la lecture du fichier.');
        setIsImporting(false);
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Importer des entreprises</h2>
      <div className="bg-white p-8 rounded-lg shadow max-w-2xl mx-auto">
        <div className="text-center">
            <label 
                htmlFor="csv-upload" 
                className="cursor-pointer group flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-10 h-10 mb-3 text-gray-400 group-hover:text-primary-500" />
                    <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold text-primary-500">Cliquez pour choisir</span> ou glissez-déposez
                    </p>
                    <p className="text-xs text-gray-500">Fichier CSV (MAX. 5MB)</p>
                    {file && <p className="mt-4 text-sm font-medium text-gray-700">{file.name}</p>}
                </div>
                <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            </label>
        </div>
        
        <p className="text-sm text-gray-500 mt-4">Le fichier CSV doit contenir les colonnes : <code className="bg-gray-200 px-1 rounded">nom_entreprise</code>, <code className="bg-gray-200 px-1 rounded">email</code>, <code className="bg-gray-200 px-1 rounded">ville</code>.</p>
        
        <div className="mt-6 text-center">
          <Button onClick={handleImport} disabled={!file || isImporting} icon={<UploadCloud size={16}/>}>
            {isImporting ? 'Importation...' : 'Importer le fichier'}
          </Button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 p-3 text-sm text-red-700 bg-red-100 rounded-lg">
            <AlertTriangle size={20} />
            <p>{error}</p>
          </div>
        )}
        {successMessage && (
            <div className="mt-4 flex items-center gap-2 p-3 text-sm text-green-700 bg-green-100 rounded-lg">
                <CheckCircle size={20} />
                <p>{successMessage}</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default ImportPage;
