import { Link } from "react-router";
import StatusBadge from '../../../components/StatusBadge';
import PriorityBadge from '../../../components/PriorityBadge';
import EditTaskModal from './EditTaskModal';
import { useState } from "react";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    short_description?: string;
    description?: string;
    priority: string;
    estimated_hours?: number;
    due_date?: string;
    status: string;
    owner: {
      id: string;
      name: string;
    };
    assignee?: {
      id: string;
      name: string;
    };
    sprint?: {
      id: string;
      name: string;
    };
  };
  onDelete?: () => void;
  epic?: any;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete, epic }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const formatDate = (dateString?: string) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return (
        <div className="bg-white rounded-2xl p-6 border border-gray-200 card-hover task-priority-medium">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                        <Link to={`/tasks/${task.id}`} className="bg-gray-100 text-blue-700 hover:underline px-3 py-1 rounded-lg text-sm font-semibold">TASK-{task.id.padStart(3, '0')}</Link>
                        <StatusBadge status={task.status} size="sm" />
                        <PriorityBadge priority={task.priority} size="sm" />
                    </div>
                    <h4 className="font-bold text-gray-900 text-lg mb-2">{task.title}</h4>
                    <p className="text-gray-600 mb-4 leading-relaxed">
                        {task.short_description || task.description || 'No description provided'}
                    </p>

                    <div className="flex items-center justify-between">
                        <div className="flex flex-col md:flex-row items-center space-x-6 text-sm">
                            <div className="flex items-center space-x-2 text-gray-600">
                                <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                                    {getInitials(task.owner.name)}
                                </div>
                                <span className="font-medium">{task.owner.name}</span>
                            </div>
                            {task.assignee && (
                                <div className="flex items-center space-x-2 text-gray-600">
                                    <div className="w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                                        {getInitials(task.assignee.name)}
                                    </div>
                                    <span className="font-medium">{task.assignee.name}</span>
                                </div>
                            )}
                            {task.due_date && (
                                <div className="flex items-center space-x-2 text-gray-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-calendar w-4 h-4">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    <span>Due {formatDate(task.due_date)}</span>
                                </div>
                            )}
                            {task.estimated_hours && (
                                <div className="flex items-center space-x-2">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-trending-up w-4 h-4 text-blue-500">
                                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                                        <polyline points="17 6 23 6 23 12" />
                                    </svg>
                                    <span className="font-semibold text-blue-600">{task.estimated_hours}h</span>
                                </div>
                            )}
                            {task.sprint ? (
                                <div className="flex items-center space-x-2 text-gray-600">
                                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium">
                                        {task.sprint.name}
                                    </span>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-2 text-gray-600">
                                    <span className=" bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                                        Not part of a sprint
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                className="p-2 rounded-lg text-blue-500 hover:text-white hover:bg-blue-500 transition-all duration-200"
                                title="Edit Task"
                                onClick={() => setIsEditModalOpen(true)}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                                    <path d="M15.232 5.232l3.536 3.536M9 11l6 6M4 7v13a2 2 0 002 2h13a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2z" />
                                </svg>
                            </button>
                            {onDelete && (
                                <button
                                    className="p-2 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
                                    title="Delete Task"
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
                </div>
            </div>
            <EditTaskModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} task={task} epic={epic} />
        </div>
    );
};

export default TaskCard;
