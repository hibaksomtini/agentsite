import React from 'react';

export const BroomIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className="h-5 w-5" 
    viewBox="0 0 24 24" 
    strokeWidth="1.5" 
    stroke="currentColor" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    {...props}
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
    <path d="M19.364 4.636a2 2 0 0 1 0 2.828l-11.314 11.314a2 2 0 0 1 -2.828 0l-1.414 -1.414a2 2 0 0 1 0 -2.828l11.314 -11.314a2 2 0 0 1 2.828 0z" />
    <path d="M12.5 5.5l5 5" />
    <path d="M3 21l3 -3" />
    <path d="M5 19l3 -3" />
    <path d="M7 17l3 -3" />
  </svg>
);