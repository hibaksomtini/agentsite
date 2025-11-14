
import React from 'react';
import { Agent } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { UserIcon } from './icons/UserIcon';
import { BuildingIcon } from './icons/BuildingIcon';

interface AgentTableProps {
  agents: Agent[];
  onEdit: (agent: Agent) => void;
  onDelete: (id: string) => void;
}

const AgentTable: React.FC<AgentTableProps> = ({ agents, onEdit, onDelete }) => {
  if (agents.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-slate-900/50 rounded-lg">
        <h3 className="text-xl font-semibold text-slate-300">Aucun agent trouvé.</h3>
        <p className="text-slate-400 mt-2">Commencez par ajouter un nouvel agent en utilisant le bouton ci-dessus.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-700">
        <thead className="bg-slate-900/50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">
              Prénom
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">
              Nom
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">
              Site Client
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-teal-300 uppercase tracking-wider">
              Fichier PDF
            </th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-slate-800 divide-y divide-slate-700">
          {agents.map((agent) => (
            <tr key={agent.id} className="hover:bg-slate-700/50 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">{agent.prenom}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">{agent.nom}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{agent.site}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                {agent.pdfFile ? (
                  <a
                    href={URL.createObjectURL(agent.pdfFile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-400 hover:text-teal-300 hover:underline"
                    title={agent.pdfFile.name}
                  >
                    Voir Fichier
                  </a>
                ) : (
                  <span className="text-slate-500">Aucun</span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div className="flex items-center justify-end gap-4">
                  <button onClick={() => onEdit(agent)} className="text-blue-400 hover:text-blue-300 transition-colors" title="Modifier">
                    <EditIcon />
                  </button>
                  <button onClick={() => onDelete(agent.id)} className="text-red-400 hover:text-red-300 transition-colors" title="Supprimer">
                    <TrashIcon />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AgentTable;
