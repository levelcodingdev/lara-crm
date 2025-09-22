import React from "react";
import PriorityBadge from "../../../components/PriorityBadge";
import StatusBadge from "../../../components/StatusBadge";

interface EpicHeaderProps {
  epic: {
    id: string;
    name: string;
    description?: string | null;
    short_description?: string | null;
    status: string;
    priority: string;
    user?: { name?: string };
    project?: { id: string; name: string };
    tasks_count?: number;
    sprints_count?: number;
    tasks_completed?: number;
  };
}

const EpicHeader: React.FC<EpicHeaderProps> = ({ epic }) => {
  // Calculate progress based on completed tasks vs total tasks
  const getProgressPercentage = () => {
    const totalTasks = Number(epic.tasks_count) || 0;
    const completedTasks = Number(epic.tasks_completed) || 0;
    if (epic.status === 'completed') return 100;
    if (epic.status === 'planning') return 0;
    if (totalTasks === 0) return 0;
    return Math.round((completedTasks / totalTasks) * 100);
  };

  const progressPercentage = getProgressPercentage();

  return (
    <>
      <div className="glass-effect rounded-2xl border border-gray-200 mb-8 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-6">
          <div className="flex items-start justify-between text-white">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-semibold">
                  {`EPIC-${String(epic.id).padStart(3, '0')}`}
                </span>
                <StatusBadge status={epic.status} withDot />
              </div>
              <h2 className="text-3xl font-bold mb-3">{epic.name}</h2>
              <p className="text-blue-100 text-lg leading-relaxed max-w-3xl">{epic.short_description}</p>
            </div>
          </div>
        </div>
        <div className="p-8">
        {/* Progress Overview Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-semibold text-gray-800">Progress Overview</span>
            <span className="text-2xl font-bold gradient-text">{progressPercentage}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div className="progress-bar h-3 rounded-full shadow-sm bg-blue-500" style={{ width: `${progressPercentage}%` }}></div>
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-2">
            <span>{epic.sprints_count || 0} sprints created</span>
            <span>{epic.tasks_completed || 0} of {epic.tasks_count || 0} tasks completed</span>
          </div>
        </div>
        {/* Meta Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-2">Epic Owner</div>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold avatar-ring">
                {epic.user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <div className="font-semibold text-gray-900">{epic.user?.name}</div>
                <div className="text-sm text-gray-500">Epic Owner</div>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-2">Project</div>
            <div className="font-semibold text-gray-900 text-lg">{epic.project?.name}</div>
          </div>
          <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-4">
            <div className="text-sm text-gray-600 mb-2">Priority</div>
            <PriorityBadge priority={epic.priority} />
          </div>
        </div>
        </div>
      </div>

    </>
  );
};

export default EpicHeader; 