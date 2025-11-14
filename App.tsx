import React, { useState, useRef, useMemo } from 'react';
import { Agent } from './types';
import { useAgents } from './hooks/useAgents';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import AgentGroupList from './components/AgentGroupList';
import AgentForm from './components/AgentForm';
import ProcessingOverlay from './components/ProcessingOverlay';
import Stats from './components/Stats';
import { extractAgentsFromFile } from './services/geminiService';
import { exportToPdf, exportToWord, exportToExcel } from './services/exportService';
import { UploadIcon } from './components/icons/UploadIcon';
import { BroomIcon } from './components/icons/BroomIcon';
import { PdfIcon } from './components/icons/PdfIcon';
import { WordIcon } from './components/icons/WordIcon';
import { ExcelIcon } from './components/icons/ExcelIcon';

const App: React.FC = () => {
  const { allAgents, filteredAgents, addAgentsBatch, updateAgent, deleteAgent, clearAgents, setSearchTerm } = useAgents();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState({ total: 0, current: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenModal = (agent: Agent) => {
    setEditingAgent(agent);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingAgent(null);
    setIsModalOpen(false);
  };

  const handleSaveAgent = (agent: Agent) => {
    updateAgent(agent);
    handleCloseModal();
  };

  const handleDeleteAgent = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet agent ?')) {
        deleteAgent(id);
    }
  };
  
  const handleClearAgents = () => {
     if (allAgents.length > 0 && window.confirm('Êtes-vous sûr de vouloir supprimer tous les agents ?')) {
        clearAgents();
    }
  }

  const handleFileImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setProcessingStatus({ total: files.length, current: 0 });

    const allNewAgents: Omit<Agent, 'id'>[] = [];
    let successfulFiles = 0;
    let quotaExceeded = false;

    // Process files sequentially to avoid rate limiting
    // FIX: Iterate directly over the FileList to ensure correct type inference for `file`.
    for (const file of files) {
      try {
        // FIX: Per Gemini API guidelines, API key is handled by the service.
        const result = await extractAgentsFromFile(file);
        
        if (result && result.length > 0) {
          allNewAgents.push(...result);
          successfulFiles++;
        }
      } catch (error) {
        if (error instanceof Error && error.message === "USER_QUOTA_EXCEEDED") {
          alert("Le quota d'utilisation de votre clé API a été dépassé. Le processus a été arrêté.\n\nConseils:\n- Attendez quelques minutes avant de réessayer.\n- Essayez d'importer un plus petit lot de fichiers.\n- Assurez-vous que votre clé API est valide et a un quota suffisant.");
          // FIX: Removed modal logic as API key is now handled by environment variables per guidelines.
          quotaExceeded = true;
          // Stop processing further files
          setProcessingStatus(prev => ({ ...prev, current: files.length })); 
          break; 
        }
        console.error(`Error processing file ${file.name}:`, error);
      } finally {
        setProcessingStatus(prev => ({ ...prev, current: prev.current + 1 }));
      }
      // Add a delay between API calls to stay under the rate limit
      if (!quotaExceeded) {
        await new Promise(resolve => setTimeout(resolve, 2100)); // ~28 requests per minute
      }
    }

    if (allNewAgents.length > 0) {
      addAgentsBatch(allNewAgents);
    }

    setIsProcessing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (!quotaExceeded) {
      const failureCount = files.length - successfulFiles;
      alert(`Importation terminée.\n${allNewAgents.length} agents ajoutés depuis ${successfulFiles} fichiers.\n${failureCount} fichiers n'ont pas pu être traités ou ne contenaient pas d'agents.`);
    }
  };

  const agentCount = allAgents.length;
  const siteCount = useMemo(() => new Set(allAgents.map(a => a.site)).size, [allAgents]);
  const clientCount = useMemo(() => {
    if (allAgents.length === 0) return 0;
    const clients = allAgents.map(a => (a.site.includes(' | ') ? a.site.split(' | ')[0].trim() : a.site.trim()));
    return new Set(clients).size;
  }, [allAgents]);


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="bg-slate-800 rounded-xl shadow-2xl p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 flex-wrap">
            <h2 className="text-2xl font-bold text-teal-400">Liste des Agents par Site</h2>
            <div className="w-full md:w-auto flex flex-col md:flex-row items-center gap-4 flex-wrap justify-center">
                <SearchBar onSearch={setSearchTerm} />
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept="application/pdf"
                    className="hidden"
                    disabled={isProcessing}
                />
                <button
                    onClick={handleFileImportClick}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
                    disabled={isProcessing}
                >
                    <UploadIcon />
                    Importer
                </button>
                 <button
                    onClick={() => exportToPdf(allAgents)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
                    disabled={isProcessing || allAgents.length === 0}
                >
                    <PdfIcon />
                    Export PDF
                </button>
                <button
                    onClick={() => exportToWord(allAgents)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
                    disabled={isProcessing || allAgents.length === 0}
                >
                    <WordIcon />
                    Export Word
                </button>
                <button
                    onClick={() => exportToExcel(allAgents)}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
                    disabled={isProcessing || allAgents.length === 0}
                >
                    <ExcelIcon />
                    Export Excel
                </button>
                 <button
                    onClick={handleClearAgents}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
                    disabled={isProcessing || allAgents.length === 0}
                    title="Vider la liste"
                >
                    <BroomIcon />
                    Vider
                </button>
            </div>
          </div>
          <Stats 
            agentCount={agentCount} 
            siteCount={siteCount} 
            clientCount={clientCount} 
          />
          <AgentGroupList
            agents={filteredAgents}
            onEdit={handleOpenModal}
            onDelete={handleDeleteAgent}
          />
        </div>
      </main>
      {isProcessing && <ProcessingOverlay status={processingStatus} />}
      {isModalOpen && editingAgent && (
        <AgentForm
          agent={editingAgent}
          onSave={handleSaveAgent}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default App;
