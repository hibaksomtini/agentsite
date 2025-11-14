import React from 'react';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { BuildingIcon } from './icons/BuildingIcon';
import { UserIcon } from './icons/UserIcon';

interface StatsProps {
  clientCount: number;
  siteCount: number;
  agentCount: number;
}

const Stats: React.FC<StatsProps> = ({ clientCount, siteCount, agentCount }) => {
  if (agentCount === 0) {
    return null; // Don't show stats if there are no agents
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <StatCard icon={<BriefcaseIcon />} title="Clients" value={clientCount} color="text-sky-400" />
      <StatCard icon={<BuildingIcon />} title="Sites" value={siteCount} color="text-amber-400" />
      <StatCard icon={<UserIcon />} title="Agents" value={agentCount} color="text-emerald-400" />
    </div>
  );
};

// FIX: Changed the type of the `icon` prop to be more specific.
// `React.ReactElement` is too generic for TypeScript to infer that `className`
// is a valid prop. By using `React.ReactElement<React.SVGProps<SVGSVGElement>>`,
// we provide the necessary type information to resolve the overload error on `React.cloneElement`.
interface StatCardProps {
    icon: React.ReactElement<React.SVGProps<SVGSVGElement>>;
    title: string;
    value: number;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => {
    return (
        <div className="bg-slate-900/50 p-4 rounded-lg flex items-center gap-4">
            <div className={`p-3 rounded-full bg-slate-800 ${color}`}>
                {React.cloneElement(icon, { className: 'h-6 w-6' })}
            </div>
            <div>
                <p className="text-sm text-slate-400">{title}</p>
                <p className="text-2xl font-bold text-slate-100">{value}</p>
            </div>
        </div>
    );
}

export default Stats;