import React, { useState, useMemo, useEffect } from 'react';
import { Company, CompanyStatus } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Send } from 'lucide-react';

interface BulkSendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: Company[];
}

const BulkSendEmailModal: React.FC<BulkSendEmailModalProps> = ({ isOpen, onClose, companies }) => {
  const { state, dispatch } = useAppContext();
  const { templates } = state;
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(templates[0].id);
    }
  }, [templates, selectedTemplateId, isOpen]);

  const emailPreview = useMemo(() => {
    const template = templates.find(t => t.id === selectedTemplateId);
    if (!template) return 'Sélectionnez un modèle pour voir un aperçu.';
    return template.content;
  }, [selectedTemplateId, templates]);

  const companiesToContact = useMemo(() => {
    return companies.filter(c => c.status !== CompanyStatus.Contacte && c.status !== CompanyStatus.Interesse);
  }, [companies]);

  const handleBulkSend = () => {
    if (!selectedTemplateId || companiesToContact.length === 0) return;

    for (const company of companiesToContact) {
        dispatch({ type: 'UPDATE_COMPANY', payload: { ...company, status: CompanyStatus.Contacte } });
        dispatch({
          type: 'ADD_LOG',
          payload: {
            id: `log-${Date.now()}-${company.id}`,
            companyId: company.id,
            companyName: company.name,
            templateId: selectedTemplateId,
            sentAt: new Date(),
          },
        });
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Envoi d'email en masse"
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={handleBulkSend} disabled={!selectedTemplateId || companiesToContact.length === 0} icon={<Send size={16}/>}>
            Envoyer à {companiesToContact.length} entreprises
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p>
            Vous êtes sur le point d'envoyer un email à <strong>{companiesToContact.length}</strong> entreprises sans site web qui n'ont pas encore été contactées.
        </p>
        <div>
          <label htmlFor="bulk-template" className="block text-sm font-medium text-gray-700 mb-1">
            Modèle de message
          </label>
          <select
            id="bulk-template"
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
          >
            <option value="" disabled>-- Choisir un modèle --</option>
            {templates.map(template => (
              <option key={template.id} value={template.id}>{template.title}</option>
            ))}
          </select>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Aperçu du modèle</h4>
          <div className="p-4 border rounded-md bg-gray-50 h-64 overflow-y-auto whitespace-pre-wrap text-sm text-gray-800">
            {emailPreview}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default BulkSendEmailModal;
