// Fix: This file was corrupted. Recreated the component from scratch to display contact history.
import React from 'react';
import { useAppContext } from '../../hooks/useAppContext';
import Modal from '../ui/Modal';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose }) => {
  const { state } = useAppContext();
  const { logs, templates } = state;

  const sortedLogs = [...logs].sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime());

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Historique des contacts"
    >
        <div className="max-h-[60vh] overflow-y-auto">
            {sortedLogs.length > 0 ? (
                <ul className="divide-y divide-gray-200">
                    {sortedLogs.map(log => {
                        const template = templates.find(t => t.id === log.templateId);
                        return (
                            <li key={log.id} className="py-4">
                                <div className="flex space-x-3">
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-medium">{log.companyName}</h3>
                                            <p className="text-sm text-gray-500">
                                                {log.sentAt.toLocaleString('fr-FR', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            Modèle utilisé : <span className="font-semibold">{template?.title || 'Inconnu'}</span>
                                        </p>
                                    </div>
                                </div>
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <p className="text-center text-gray-500 py-8">Aucun contact n'a encore été envoyé.</p>
            )}
        </div>
    </Modal>
  );
};

export default HistoryModal;
