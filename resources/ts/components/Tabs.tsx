import React from "react";

export interface Tab {
  label: string;
  icon?: React.ReactNode;
  value: string;
  badge?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  active: string;
  onChange: (value: string) => void;
  className?: string;
  children?: React.ReactNode;
}

const Tabs: React.FC<TabsProps> = ({ tabs, active, onChange, className = "", children }) => {
  return (
    <div className={`glass-effect rounded-2xl border border-gray-200 overflow-hidden ${className}`}>
      <div className="px-6 py-4 border-b border-gray-100 bg-transparent">
        <nav className="flex space-x-2">
          {tabs.map(tab => (
            <button
              key={tab.value}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center space-x-2
                ${active === tab.value
                  ? "bg-blue-600 text-white shadow tab-active"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"}
              `}
              onClick={() => onChange(tab.value)}
              type="button"
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge && <span className={`ml-2 ${active === tab.value ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"} text-xs size-5 flex items-center justify-center rounded-full`}>{tab.badge}</span>}
            </button>
          ))}
        </nav>
      </div>
      <div className="p-8">{children}</div>
    </div>
  );
};

export default Tabs; 