import React from 'react';

interface TimeEntryCardProps {
  timeEntry: any;
  onDelete?: (id: string) => void;
}

const TimeEntryCard: React.FC<TimeEntryCardProps> = ({ timeEntry, onDelete }) => {
  return (
    <div className="bg-white rounded-lg p-4 flex flex-col gap-1 border border-gray-100 relative group transition hover:bg-gray-50">
      <div className="flex items-start justify-between mb-1">
        <div>
          <span className="font-semibold text-gray-800">{timeEntry.user?.name || 'Unknown User'}</span>
          <span className="ml-2 text-xs text-gray-400">{new Date(timeEntry.created_at).toLocaleString()}</span>
        </div>
        {onDelete && (
          <button
            className="p-1 rounded-full hover:bg-red-50 focus:bg-red-100 transition ml-2 text-red-400 hover:text-red-600 focus:text-red-700"
            onClick={() => onDelete(timeEntry.id)}
            title="Delete entry"
            style={{ lineHeight: 0 }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        )}
      </div>
      <div className="text-gray-700 mt-1">
        {timeEntry.description || <span className="italic text-gray-400">No description</span>}
      </div>
      <div className="text-sm text-blue-600 font-bold mt-2">{timeEntry.duration} min</div>
    </div>
  );
};

export default TimeEntryCard; 