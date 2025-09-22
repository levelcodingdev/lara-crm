import React from "react";

const PRIORITY_MAP = {
  low: {
    label: "Low",
    color: "bg-gray-100 text-gray-700",
    icon: null,
  },
  medium: {
    label: "Medium",
    color: "bg-blue-100 text-blue-800",
    icon: null,
  },
  high: {
    label: "High",
    color: "bg-red-100 text-red-800",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-alert-triangle w-3 h-3 inline mr-1"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
    ),
  },
  critical: {
    label: "Critical",
    color: "bg-red-600 text-white",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-alert-circle w-3 h-3 inline mr-1"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
    ),
  },
};

type Priority = "low" | "medium" | "high" | "critical";

interface PriorityBadgeProps {
  priority: Priority | string;
  className?: string;
  size?: "sm" | "md";
}

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className = "", size = "md" }) => {
  const p = PRIORITY_MAP[priority as Priority] || PRIORITY_MAP.low;
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${p.color} ${padding} ${className}`}>
      {p.icon}
      {p.label}
    </span>
  );
};

export default PriorityBadge; 