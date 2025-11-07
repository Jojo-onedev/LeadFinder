
import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { EmailTemplate } from '../types';
import Button from '../components/ui/Button';
import { Plus, Save, Trash2, Edit, X } from 'lucide-react';

const TemplateEditor: React.FC<{
  template: EmailTemplate | null;
  onSave: (template: EmailTemplate) => void;
  onCancel: () => void;
}> = ({ template, onSave, onCancel }) => {
  const [title, setTitle] = useState(template?.title || '');
  const [content, setContent] = useState(template?.content || '');

  const handleSave = () => {
    if (title && content) {
      onSave({
        id: template?.id || `template-${Date.now()}`,
        title,
        content,
      });
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow mb-6">
      <h3 className="text-xl font-semibold mb-4">{template ? 'Modifier le modèle' : 'Nouveau modèle'}</h3>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Titre du modèle"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
        />
        <textarea
          placeholder="Contenu du modèle... Utilisez {{nom_entreprise}}, {{ville}}, {{secteur}}"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={8}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
        />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} icon={<X size={16}/>}>Annuler</Button>
        <Button onClick={handleSave} icon={<Save size={16}/>}>Sauvegarder</Button>
      </div>
    </div>
  );
};


const TemplatesPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleSave = (template: EmailTemplate) => {
    if (state.templates.some(t => t.id === template.id)) {
      dispatch({ type: 'UPDATE_TEMPLATE', payload: template });
    } else {
      dispatch({ type: 'ADD_TEMPLATE', payload: template });
    }
    setEditingTemplate(null);
    setIsCreating(false);
  };
  
  const handleDelete = (id: string) => {
      if(window.confirm("Êtes-vous sûr de vouloir supprimer ce modèle ?")) {
          dispatch({ type: 'DELETE_TEMPLATE', payload: id });
      }
  }

  const handleCancel = () => {
    setEditingTemplate(null);
    setIsCreating(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">Modèles de messages</h2>
        <Button onClick={() => { setIsCreating(true); setEditingTemplate(null); }} icon={<Plus size={16}/>}>
          Nouveau modèle
        </Button>
      </div>

      {(isCreating || editingTemplate) && (
        <TemplateEditor 
            template={editingTemplate}
            onSave={handleSave}
            onCancel={handleCancel}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.templates.map(template => (
          <div key={template.id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
            <h4 className="font-bold text-lg mb-2">{template.title}</h4>
            <p className="text-gray-600 text-sm line-clamp-3">{template.content}</p>
            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setEditingTemplate(template)} icon={<Edit size={16}/>}>Modifier</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(template.id)} icon={<Trash2 size={16}/>}>Supprimer</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplatesPage;
