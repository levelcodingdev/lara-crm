import React from "react";
import { Link } from "react-router";
import StatusBadge from '../../../components/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge';

export type Epic = {
    id: string;
    name: string;
    short_description?: string | null;
    description?: string | null;
    priority: "low" | "medium" | "high" | "critical";
    status: "planning" | "active" | "completed";
    created_at?: string;
    updated_at?: string;
    project?: { name?: string };
    tasks_count?: number;
    tasks_completed?: number;
    end_date?: string
};

interface EpicCardProps extends Epic {
    onDelete?: () => void;
}

const EpicCard: React.FC<EpicCardProps> = ({ id, name, short_description, priority, status, end_date, project, onDelete, tasks_count, tasks_completed }) => {
    const progress = tasks_count && tasks_count > 0 ? Math.round(((tasks_completed || 0) / tasks_count) * 100) : 0;
    return (
        <Link to={`/epics/${id}`} className="epic-card block active bg-white p-6 card-hover border border-gray-200 rounded-xl mb-4 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg text-xs font-semibold">{`EPIC-${String(id).padStart(3, '0')}`}</span>
                        <StatusBadge status={status} size="sm" withDot />
                        <PriorityBadge priority={priority} size="sm" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{name}</h3>
                    <p className="text-gray-600 mb-4">{short_description}</p>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center -space-x-2">
                                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-semibold avatar-ring">JS</div>
                                <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold avatar-ring">SJ</div>
                            </div>
                            <div className="text-sm text-gray-600">
                                <span>Due Date: <span className="font-medium">{end_date}</span></span>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div>
                                <div className="flex justify-between text-sm text-gray-600 mb-1">
                                    <span>Progress</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="w-32 bg-gray-200 rounded-full h-2">
                                    <div className="progress-bar h-2 rounded-full bg-indigo-300" style={{ width: `${progress}%` }}></div>
                                </div>
                            </div>
                            {onDelete && (
                                <button
                                    className="p-2 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
                                    title="Delete Epic"
                                    onClick={e => { e.stopPropagation(); e.preventDefault(); onDelete(); }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
                                        <line x1="10" y1="11" x2="10" y2="17" />
                                        <line x1="14" y1="11" x2="14" y2="17" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default EpicCard;