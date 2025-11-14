
import { useState, useMemo } from 'react';
import { Agent } from '../types';

export const useAgents = () => {
  const [allAgents, setAgents] = useState<Agent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const addAgentsBatch = (newAgents: Omit<Agent, 'id'>[]) => {
    setAgents(prevAgents => {
      const existingAgentKeys = new Set(
        prevAgents.map(agent => `${agent.prenom.trim()}|${agent.nom.trim()}|${agent.site.trim()}`)
      );

      const seenInBatch = new Set<string>();

      const uniqueNewAgents = newAgents.filter(agent => {
        const key = `${agent.prenom.trim()}|${agent.nom.trim()}|${agent.site.trim()}`;
        if (existingAgentKeys.has(key) || seenInBatch.has(key)) {
          return false;
        }
        seenInBatch.add(key);
        return true;
      });

      if (uniqueNewAgents.length === 0) {
        return prevAgents;
      }

      const agentsWithIds: Agent[] = uniqueNewAgents.map(agent => ({
        ...agent,
        id: crypto.randomUUID(),
      }));

      return [...agentsWithIds, ...prevAgents];
    });
  };

  const updateAgent = (updatedAgent: Agent) => {
    setAgents(prevAgents =>
      prevAgents.map(agent => (agent.id === updatedAgent.id ? updatedAgent : agent))
    );
  };

  const deleteAgent = (id: string) => {
    setAgents(prevAgents => prevAgents.filter(agent => agent.id !== id));
  };

  const clearAgents = () => {
    setAgents([]);
  };

  const filteredAgents = useMemo(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    if (!lowercasedFilter) return allAgents;
    return allAgents.filter(
      agent =>
        agent.prenom.toLowerCase().includes(lowercasedFilter) ||
        agent.nom.toLowerCase().includes(lowercasedFilter) ||
        agent.site.toLowerCase().includes(lowercasedFilter)
    );
  }, [allAgents, searchTerm]);

  return {
    allAgents,
    filteredAgents,
    addAgentsBatch,
    updateAgent,
    deleteAgent,
    clearAgents,
    setSearchTerm,
  };
};