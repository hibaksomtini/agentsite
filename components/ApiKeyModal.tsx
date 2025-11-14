
import React, { useState } from 'react';
import { KeyIcon } from './icons/KeyIcon';

interface ApiKeyModalProps {
  currentApiKey: string | null;
  onSave: (apiKey: string) => void;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ currentApiKey, onSave, onClose }) => {
  const [apiKey, setApiKey] = useState(currentApiKey || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(apiKey);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4">
      <div className="bg-slate-800 rounded-lg shadow-xl w-full max-w-md transform transition-all animate-fade-in-up">
        <div className="px-6 py-4 border-b border-slate-700">
          <h3 className="text-lg font-medium leading-6 text-white">Gérer la Clé API Gemini</h3>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
             <p className="text-sm text-slate-300">
              Pour utiliser cette application, vous avez besoin d'une clé API Gemini. Votre clé est enregistrée uniquement dans le stockage local de votre navigateur.
            </p>
            <div className="relative">
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-300 mb-1">Votre Clé API</label>
              <div className="absolute inset-y-0 left-0 top-6 pl-3 flex items-center pointer-events-none">
                <KeyIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="password"
                name="apiKey"
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
                placeholder="Entrez votre clé API ici"
                className="block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm py-2 pl-10 pr-3 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm text-white"
              />
            </div>
             <div className="text-center">
                <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-teal-400 hover:text-teal-300 hover:underline"
                >
                    Obtenir une clé API depuis Google AI Studio
                </a>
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
              className="py-2 px-4 bg-teal-500 text-white rounded-md hover:bg-teal-600 transition disabled:bg-slate-500"
              disabled={!apiKey.trim()}
            >
              Sauvegarder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;
