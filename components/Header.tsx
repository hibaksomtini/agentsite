import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-10">
      <div className="container mx-auto px-4 md:px-8 py-4">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          <span className="text-teal-400">Agent</span> Site Manager
        </h1>
        <p className="text-slate-400 mt-1">Importez, visualisez par site, et exportez les listes d'agents.</p>
      </div>
    </header>
  );
};

export default Header;