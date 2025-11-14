import React, { useState, useEffect, useRef } from 'react';
import { Agent } from '../types';
import { UserIcon } from './icons/UserIcon';
import { BuildingIcon } from './icons/BuildingIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { TrashIcon } from './icons/TrashIcon';

interface AgentFormProps {
  agent: Agent;
  onSave: (agent: Agent) => void;
  onClose: () => void;
}

const AgentForm: React.FC<AgentFormProps> = ({ agent, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    prenom: agent.prenom,
    nom: agent.nom,
    site: agent.site,
    pdfFile: agent.pdfFile,
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFormData({
      prenom: agent.prenom,
      nom: agent.nom,
      site: agent.site,
      pdfFile: agent.pdfFile,
    });
  }, [agent]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData(prev => ({ ...prev, pdfFile: e.target.files![0] }));
    }
  };

  const handleRemoveFile = () => {
    setFormData(prev => ({ ...prev, pdfFile: undefined }));
    if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...agent, ...formData });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-md transform transition-all animate-fade-in-up">
        <div className="px-6 py-4 border-b border-slate-700">
          <h3 className="text-lg font-medium leading-6 text-white">Modifier un Agent</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <div className="relative">
              <label htmlFor="prenom" className="block text-sm font-medium text-slate-300 mb-1">Prénom</label>
              <div className="absolute inset-y-0 left-0 top-6 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                name="prenom"
                id="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
                className="block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 pl-10 pr-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm text-white"
              />
            </div>
            <div className="relative">
              <label htmlFor="nom" className="block text-sm font-medium text-slate-300 mb-1">Nom</label>
              <div className="absolute inset-y-0 left-0 top-6 pl-3 flex items-center pointer-events-none">
                <UserIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                name="nom"
                id="nom"
                value={formData.nom}
                onChange={handleChange}
                required
                className="block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 pl-10 pr-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm text-white"
              />
            </div>
            <div className="relative">
              <label htmlFor="site" className="block text-sm font-medium text-slate-300 mb-1">Site Client</label>
               <div className="absolute inset-y-0 left-0 top-6 pl-3 flex items-center pointer-events-none">
                <BuildingIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                name="site"
                id="site"
                value={formData.site}
                onChange={handleChange}
                required
                className="block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 pl-10 pr-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm text-white"
              />
            </div>
            <div>
                <label htmlFor="pdfFile" className="block text-sm font-medium text-slate-300 mb-1">Fichier PDF (optionnel)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                         <PaperclipIcon className="mx-auto h-12 w-12 text-slate-400" />
                        {formData.pdfFile ? (
                             <div className="text-sm text-slate-300 flex items-center justify-center gap-2">
                                <span>{formData.pdfFile.name}</span>
                                <button type="button" onClick={handleRemoveFile} className="text-red-400 hover:text-red-300" title="Supprimer le fichier">
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                             </div>
                        ) : (
                            <div className="flex text-sm text-slate-400">
                                <label htmlFor="pdfFile" className="relative cursor-pointer bg-slate-700 rounded-md font-medium text-teal-400 hover:text-teal-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-slate-800 focus-within:ring-teal-500 px-2 py-1">
                                    <span>Télécharger un fichier</span>
                                    <input id="pdfFile" name="pdfFile" type="file" accept="application/pdf" className="sr-only" onChange={handleFileChange} ref={fileInputRef}/>
                                </label>
                                <p className="pl-1">ou glisser-déposer</p>
                            </div>
                        )}
                        <p className="text-xs text-slate-500">PDF uniquement</p>
                    </div>
                </div>
            </div>
          </div>
          <div className="bg-slate-900/50 px-6 py-3 flex justify-end gap-3 rounded-b-lg">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="py-2 px-4 bg-teal-500 text-white rounded-md hover:bg-teal-600 transition"
            >
              Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgentForm;