import React from 'react';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface ProcessingOverlayProps {
    status: {
        total: number;
        current: number;
    }
}

const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ status }) => {
    const progress = status.total > 0 ? (status.current / status.total) * 100 : 0;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col justify-center items-center z-50 text-white">
            <SpinnerIcon className="h-16 w-16 animate-spin text-teal-400" />
            <h2 className="text-2xl font-bold mt-4">Traitement en cours...</h2>
            <p className="text-lg mt-2">{`Fichier ${status.current} sur ${status.total}`}</p>
            <div className="w-1/2 max-w-md mt-4 bg-slate-700 rounded-full h-2.5">
                <div 
                    className="bg-teal-500 h-2.5 rounded-full" 
                    style={{ width: `${progress}%`, transition: 'width 0.3s ease-in-out' }}
                ></div>
            </div>
        </div>
    );
};

export default ProcessingOverlay;
