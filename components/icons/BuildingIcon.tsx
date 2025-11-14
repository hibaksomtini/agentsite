
import React from 'react';

export const BuildingIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className="h-5 w-5 text-slate-400" 
    viewBox="0 0 20 20" 
    fill="currentColor"
    {...props}
  >
    <path 
      fillRule="evenodd" 
      d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 11-2 0V4H6v12a1 1 0 11-2 0V4zm5 4a1 1 0 011-1h2a1 1 0 110 2H10a1 1 0 01-1-1zm-1 4a1 1 0 100 2h2a1 1 0 100-2H8z" 
      clipRule="evenodd" 
    />
  </svg>
);
