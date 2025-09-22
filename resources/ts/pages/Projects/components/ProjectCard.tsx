import { Link } from "react-router";
import StatusBadge from '../../../components/StatusBadge';

interface ProjectCardProps {
  id: string;
  name: string;
  description?: string | null;
  status: string;
  users?: Array<{
    id: string;
    name: string;
    email: string;
  }>;
  tasks_count?: number;
  tasks_completed?: number;
  onDelete?: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ id, name, description, status, users = [], tasks_count = 0, tasks_completed = 0, onDelete }) => {
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const getAvatarColor = (index: number) => {
        const colors = [
            'bg-gradient-to-r from-blue-500 to-purple-500',
            'bg-gradient-to-r from-green-400 to-blue-500',
            'bg-gradient-to-r from-purple-400 to-pink-500',
            'bg-gradient-to-r from-yellow-400 to-orange-500',
            'bg-gradient-to-r from-red-400 to-pink-500',
            'bg-gradient-to-r from-indigo-400 to-purple-500',
        ];
        return colors[index % colors.length];
    };

    const progress = tasks_count > 0 ? Math.round((tasks_completed / tasks_count) * 100) : 0;

    return (
        <Link to={`/project/${id}`} className="glass-effect project-card active bg-white p-6 card-hover border border-gray-200 rounded-xl hover:shadow-xl">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-lg text-xs font-semibold">
                            {`PROJ-${String(id).padStart(3, '0')}`}
                        </span>
                        <StatusBadge status={status} size="sm" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 truncate" title={name}>{name}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-1" title={description || ''}>{description}</p>

                    <div className="flex mb-4">
                        <div className="w-full">
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>Progress</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="w-[100%] bg-gray-200 rounded-full h-2">
                                <div className="progress-bar h-2 rounded-full bg-indigo-300" style={{width: `${progress}%`}}></div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center -space-x-2">
                                {users.slice(0, 3).map((user, index) => (
                                    <div 
                                        key={user.id}
                                        className={`w-8 h-8 ${getAvatarColor(index)} rounded-full flex items-center justify-center text-white text-xs font-semibold avatar-ring`}
                                        title={user.name}
                                    >
                                        {getInitials(user.name)}
                                    </div>
                                ))}
                                {users.length > 3 && (
                                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-semibold avatar-ring">
                                        +{users.length - 3}
                                    </div>
                                )}
                                {users.length === 0 && (
                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-xs font-semibold">
                                        -
                                    </div>
                                )}
                            </div>
                            <div className="text-sm text-gray-600">
                                <span>{users.length} member{users.length !== 1 ? 's' : ''}</span>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            {onDelete && (
                                <button
                                    className="p-2 rounded-lg text-red-500 hover:text-white hover:bg-red-500 transition-all duration-200"
                                    title="Delete Project"
                                    onClick={e => { e.preventDefault(); e.stopPropagation(); onDelete(); }}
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
}

export default ProjectCard;