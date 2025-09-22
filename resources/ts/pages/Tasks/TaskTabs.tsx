import React, { useState } from 'react';
import Tabs from '../../components/Tabs';
import TimeTracker from './tabs/TimeTracker';
import CommentsTab from './tabs/CommentsTab';

interface TaskTabsProps {
  task: any;
}

const getCurrentUserId = () => '1';

const TaskTabs: React.FC<TaskTabsProps> = ({ task }) => {
  const [activeTab, setActiveTab] = useState('time');

  return (
    <div className="mt-8">
      <Tabs
        tabs={[
          { label: 'Time Tracker', value: 'time' },
          { label: 'Comments', value: 'comments' },
        ]}
        active={activeTab}
        onChange={setActiveTab}
      >
        {activeTab === 'time' && (
          <TimeTracker
            task={task}
            userId={getCurrentUserId()}
          />
        )}
        {activeTab === 'comments' && (
          <CommentsTab taskId={task.id} />
        )}
      </Tabs>
    </div>
  );
};

export default TaskTabs; 