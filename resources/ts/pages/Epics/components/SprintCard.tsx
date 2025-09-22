import React, { useState } from "react";
import TaskCard from './TaskCard';
import { Link } from "react-router";

interface SprintCardProps {
  sprint: {
    id: string;
    name: string;
    description?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    status: string;
    completed_at?: string | null;
    tasks?: Array<{
      id: string;
      status: string;
      estimated_hours?: number;
      completed_at?: string | null;
      priority: string;
      assignee?: {
        name: string;
      };
    }>;
  };
  onDelete?: () => void;
}

const SprintCard: React.FC<SprintCardProps> = ({ sprint, onDelete }) => {
  const [showTasks, setShowTasks] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning": return "bg-yellow-100 text-yellow-800";
      case "active": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "planning":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-yellow-600">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12,6 12,12 16,14"></polyline>
          </svg>
        );
      case "active":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-blue-600">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
          </svg>
        );
      case "completed":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-green-600">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-gray-600">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        );
    }
  };

  const getStatusIconBg = (status: string) => {
    switch (status) {
      case "planning": return "bg-yellow-100";
      case "active": return "bg-blue-100";
      case "completed": return "bg-green-100";
      default: return "bg-gray-100";
    }
  };

  const formatDateRange = () => {
    if (sprint.start_date && sprint.end_date) {
      const startDate = new Date(sprint.start_date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      const endDate = new Date(sprint.end_date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      return `${startDate} - ${endDate}`;
    } else if (sprint.start_date) {
      const startDate = new Date(sprint.start_date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      return `Starts ${startDate}`;
    } else if (sprint.end_date) {
      const endDate = new Date(sprint.end_date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      return `Ends ${endDate}`;
    }
    return "No dates set";
  };

  const calculateTaskStats = () => {
    const tasks = sprint.tasks || [];
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.status === 'done' || task.completed_at).length;
    const totalEstimatedHours = tasks.reduce((sum, task) => sum + (task.estimated_hours || 0), 0);
    
    return {
      totalTasks,
      completedTasks,
      totalEstimatedHours: Math.round(totalEstimatedHours * 10) / 10 // Round to 1 decimal place
    };
  };

  const calculateProgress = () => {    
    const { totalTasks, completedTasks } = calculateTaskStats();
    if (totalTasks === 0) return 0;
    
    return Math.round((completedTasks / totalTasks) * 100);
  };

  const calculateDuration = () => {
    if (sprint.start_date && sprint.end_date) {
      const start = new Date(sprint.start_date);
      const end = new Date(sprint.end_date);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  const progress = calculateProgress();
  const duration = calculateDuration();
  const { totalTasks, completedTasks, totalEstimatedHours } = calculateTaskStats();

  return (
    <Link to={`/sprints/${sprint.id}`} className="bg-white rounded-2xl block p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300 cursor-pointer">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 ${getStatusIconBg(sprint.status)} rounded-xl flex items-center justify-center`}>
            {getStatusIcon(sprint.status)}
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-lg">{sprint.name}</h4>
            <p className="text-sm text-gray-600">{formatDateRange()}</p>
            {sprint.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{sprint.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${getStatusColor(sprint.status)}`}>
            {sprint.status.charAt(0).toUpperCase() + sprint.status.slice(1)}
          </span>
          {onDelete && (
            <button
              className="p-2 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
              title="Delete Sprint"
              onClick={onDelete}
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
      
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Sprint Progress</span>
          <span className="text-sm font-bold text-green-600">{progress}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-500 h-2 rounded-full transition-all duration-1000" 
            style={{width: `${progress}%`}}
          ></div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="text-2xl font-bold text-gray-900">{totalTasks}</div>
          <div className="text-sm text-gray-600">Tasks</div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="text-2xl font-bold text-gray-900">{completedTasks}</div>
          <div className="text-sm text-gray-600">Tasks Completed</div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="text-2xl font-bold text-blue-600">{totalEstimatedHours}</div>
          <div className="text-sm text-gray-600">Hours Estimated</div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3">
          <div className="text-2xl font-bold text-green-600">{duration}</div>
          <div className="text-sm text-gray-600">Days Duration</div>
        </div>
      </div>
    </Link>
  );
};

export default SprintCard;