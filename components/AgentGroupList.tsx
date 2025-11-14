import React, { useMemo } from 'react';
import { Agent } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { UserIcon } from './icons/UserIcon';
import { BuildingIcon } from './icons/BuildingIcon';

interface AgentGroupListProps {
  agents: Agent[];
  onEdit: (agent: Agent) => void;
  onDelete: (id: string) => void;
}

const AgentGroupList: React.FC<AgentGroupListProps> = ({ agents, onEdit, onDelete }) => {
  
  const groupedAgents = useMemo(() => {
    return agents.reduce((acc, agent) => {
      const site = agent.site || 'Non assigné';
      if (!acc[site]) {
        acc[site] = [];
      }
      acc[site].push(agent);
      return acc;
    }, {} as Record<string, Agent[]>);
  }, [agents]);

  if (agents.length === 0) {
    return (
      <div className="text-center py-16 px-6 bg-slate-900/50 rounded-lg">
        <h3 className="text-xl font-semibold text-slate-300">Aucun agent trouvé.</h3>
        <p className="text-slate-400 mt-2">Commencez par importer des fichiers PDF pour peupler la liste.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* FIX: Explicitly type map parameters to ensure siteAgents is correctly inferred as Agent[] */
      Object.entries(groupedAgents).sort(([a], [b]) => a.localeCompare(b)).map(([site, siteAgents]: [string, Agent[]]) => (
        <div key={site} className="bg-slate-800 rounded-xl shadow-lg overflow-hidden">
          <div className="bg-slate-900/50 px-6 py-4">
            <h3 className="text-xl font-bold text-teal-400 flex items-center gap-2">
              <BuildingIcon className="h-6 w-6" />
              <span>{site}</span>
            </h3>
          </div>
          <ul className="divide-y divide-slate-700">
            {/* FIX: Create a shallow copy for sorting. This resolves a potential type error and avoids mutating data derived from props during render, which is a React anti-pattern. */}
            {[...siteAgents].sort((a,b) => a.nom.localeCompare(b.nom)).map((agent) => (
              <li key={agent.id} className="px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-700/50 transition-colors">
                <div className="flex-1">
                  <p className="text-lg font-medium text-slate-100 flex items-center gap-2">
                    <UserIcon className="h-5 w-5" />
                    {`${agent.prenom} ${agent.nom}`}
                  </p>
                  {agent.pdfFile && (
                    <a
                      href={URL.createObjectURL(agent.pdfFile)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-teal-400 hover:text-teal-300 hover:underline mt-1 inline-block"
                      title={agent.pdfFile.name}
                    >
                      Voir le Fichier Source
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-4 self-end sm:self-center">
                  <button onClick={() => onEdit(agent)} className="text-blue-400 hover:text-blue-300 transition-colors" title="Modifier">
                    <EditIcon />
                  </button>
                  <button onClick={() => onDelete(agent.id)} className="text-red-400 hover:text-red-300 transition-colors" title="Supprimer">
                    <TrashIcon />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default AgentGroupList;