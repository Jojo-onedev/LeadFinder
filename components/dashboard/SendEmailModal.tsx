
import React, { useState, useMemo, useEffect } from 'react';
import { Company, EmailTemplate, CompanyStatus } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Send } from 'lucide-react';

interface SendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company;
}

const SendEmailModal: React.FC<SendEmailModalProps> = ({ isOpen, onClose, company }) => {
  const { state, dispatch } = useAppContext();
  const { templates } = state;
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(templates[0].id);
    }
  }, [templates, selectedTemplateId]);

  const replaceVariables = (content: string) => {
    return content
      .replace(/{{nom_entreprise}}/g, company.name)
      .replace(/{{ville}}/g, company.city)
      .replace(/{{secteur}}/g, company.industry);
  };

  const emailPreview = useMemo(() => {
    const template = templates.find(t => t.id === selectedTemplateId);
    if (!template) return 'Sélectionnez un modèle pour voir un aperçu.';
    return replaceVariables(template.content);
  }, [selectedTemplateId, templates, company]);

  const handleSendEmail = () => {
    if (!selectedTemplateId) return;

    dispatch({ type: 'UPDATE_COMPANY', payload: { ...company, status: CompanyStatus.Contacte } });
    dispatch({
      type: 'ADD_LOG',
      payload: {
        id: `log-${Date.now()}`,
        companyId: company.id,
        companyName: company.name,
        templateId: selectedTemplateId,
        sentAt: new Date(),
      },
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Envoyer un email à ${company.name}`}
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={handleSendEmail} disabled={!selectedTemplateId} icon={<Send size={16}/>}>
            Envoyer
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="template" className="block text-sm font-medium text-gray-700 mb-1">
            Modèle de message
          </label>
          <select
            id="template"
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
          <h4 className="text-sm font-medium text-gray-700 mb-1">Aperçu</h4>
          <div className="p-4 border rounded-md bg-gray-50 h-64 overflow-y-auto whitespace-pre-wrap text-sm text-gray-800">
            {emailPreview}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SendEmailModal;
