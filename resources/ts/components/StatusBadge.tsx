import React from "react";

const STATUS_MAP = {
  planning: {
    label: "Planning",
    color: "bg-yellow-500/90 text-white",
    dot: "bg-yellow-400",
  },
  todo: {
    label: "Planning",
    color: "bg-gray-500/90 text-white",
    dot: "bg-yellow-400",
  },
  active: {
    label: "Active",
    color: "bg-green-500/90 text-white status-pulse",
    dot: "bg-green-400",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-blue-500/90 text-white status-pulse",
    dot: "bg-blue-400",
  },
  review: {
    label: "Review",
    color: "bg-yellow-500/90 text-white",
    dot: "bg-yellow-400",
  },
  done: {
    label: "Done",
    color: "bg-green-500/90 text-white",
    dot: "bg-green-400",
  },
  completed: {
    label: "Completed",
    color: "bg-green-400/90 text-white",
    dot: "bg-green-400",
  },
};

type Status = "planning" | "active" | "completed";

interface StatusBadgeProps {
  status: Status | string;
  className?: string;
  size?: "sm" | "md";
  withDot?: boolean;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "", size = "md", withDot = false }) => {
  const s = STATUS_MAP[status as Status] || STATUS_MAP.planning;
  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${s.color} ${padding} ${className}`}>
      {withDot && <span className={`w-2 h-2 rounded-full mr-1 ${s.dot}`}></span>}
      {s.label}
    </span>
  );
};

export default StatusBadge; 