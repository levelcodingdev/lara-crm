import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
} from '@dnd-kit/core';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { gql, useMutation, useQuery } from '@apollo/client';
import { CSS } from '@dnd-kit/utilities';
import toast from 'react-hot-toast';
import { Link } from "react-router";
import PriorityBadge from '../../../components/PriorityBadge';
import StatusBadge from '../../../components/StatusBadge';

interface Task {
  id: string;
  title: string;
  short_description?: string;
  priority: string;
  status: string;
  estimated_hours?: number;
  due_date?: string;
  epic?: { id: string; name: string };
  sprint?: { id: string; name: string };
  owner?: { id: string; name: string };
  assignee?: { id: string; name: string };
  order?: number;
}

interface KanbanBoardProps {
  projectId: string;
}

const UPDATE_TASK_STATUS_AND_ORDER = gql`
  mutation UpdateTaskStatusAndOrder($id: ID!, $status: String!, $order: Int!) {
    updateTaskStatusAndOrder(id: $id, status: $status, order: $order) {
      id
      status
      order
    }
  }
`;

const PROJECT_TASKS_QUERY = gql`
  query ProjectTasks($projectId: ID!) {
    projectTasks(projectId: $projectId) {
      id
      title
      short_description
      priority
      status
      estimated_hours
      due_date
      epic {
        id
        name
      }
      sprint {
        id
        name
      }
      owner {
        id
        name
      }
      assignee {
        id
        name
      }
      order
    }
  }
`;

const STATUSES = [
  { key: 'todo', label: 'To Do', color: 'bg-gray-50', border: 'border-gray-200' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-blue-50', border: 'border-blue-200' },
  { key: 'review', label: 'Review', color: 'bg-yellow-50', border: 'border-yellow-200' },
  { key: 'done', label: 'Done', color: 'bg-green-50', border: 'border-green-200' },
];

const KanbanTaskCard: React.FC<{
  task: Task;
  isDragging?: boolean;
}> = ({ task, isDragging }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging: dragging } = useDraggable({
    id: task.id,
  });
  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: dragging ? 10 : undefined,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg p-4 border shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer select-none ${
        task.status === 'todo' ? 'border-gray-200' :
        task.status === 'in_progress' ? 'border-blue-200' :
        task.status === 'review' ? 'border-yellow-200' :
        'border-green-200'
      } ${isDragging || dragging ? 'opacity-60' : ''}`}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex flex-col flex-1 mr-2">
          <Link to={`/tasks/${task.id}`} className="text-xs font-bold text-blue-700 hover:underline mb-1">TASK-{String(task.id).padStart(3, '0')}</Link>
          <h4 className="font-medium text-gray-900 text-sm leading-tight line-clamp-1">{task.title}</h4>
        </div>
        <PriorityBadge priority={task.priority} size="sm" />
      </div>
      {task.short_description && (
        <p className="text-gray-600 text-xs mb-3 line-clamp-1 leading-relaxed">{task.short_description}</p>
      )}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1">
            <StatusBadge status={task.status} size="sm" />
            <span className="text-gray-600">{task.assignee?.name || 'Unassigned'}</span>
          </div>
          {task.estimated_hours && (
            <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-500">{task.estimated_hours}h</span>
          )}
        </div>
        {task.epic && (
          <Link to={`/epics/${task.epic.id}`} className="block text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded-md border border-blue-100">
            📋 {task.epic.name}
          </Link>
        )}
        {task.sprint && (
          <Link to={`/sprints/${task.sprint.id}`} className="block text-xs text-green-700 bg-green-50 px-2 py-1 rounded-md border border-blue-100">
            📋 {task.sprint.name}
          </Link>
        )}
      </div>
    </div>
  );
};

const KanbanColumn: React.FC<{
  status: string;
  label: string;
  color: string;
  border: string;
  children: React.ReactNode;
  isOver: boolean;
}> = ({ status, label, color, border, children, isOver }) => {
  const { setNodeRef, isOver: isDroppableOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`${color} ${border} rounded-xl p-4 min-h-[200px] transition-shadow duration-200 ${isOver || isDroppableOver ? 'ring-2 ring-blue-400' : ''}`}
      style={{ minHeight: 200 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">{label}</h3>
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({ projectId }) => {
  const { data, loading } = useQuery(PROJECT_TASKS_QUERY, {
    variables: { projectId },
    skip: !projectId
  });
  const initialTasks = data?.projectTasks || [];
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [updateTaskStatusAndOrder] = useMutation(UPDATE_TASK_STATUS_AND_ORDER);

  useEffect(() => {
    if (JSON.stringify(tasks) !== JSON.stringify(initialTasks)) {
      setTasks(initialTasks);
    }
  }, [JSON.stringify(initialTasks)]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const grouped = STATUSES.reduce((acc, status) => {
    acc[status.key] = tasks
      .filter((t) => t.status === status.key)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return acc;
  }, {} as Record<string, Task[]>);

  const [overColumn, setOverColumn] = useState<string | null>(null);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setOverColumn(null);
    if (!over) return;
    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;
    // If dropped on a column
    if (STATUSES.some((s) => s.key === over.id)) {
      const newStatus = over.id as string;
      const newOrder = grouped[newStatus].length;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === active.id ? { ...t, status: newStatus, order: newOrder } : t
        )
      );
      toast.promise(
        updateTaskStatusAndOrder({ variables: { id: active.id, status: newStatus, order: newOrder } }),
        {
          loading: 'Updating task...',
          success: 'Task updated!',
          error: 'Failed to update task',
        }
      );
    } else {
      // Dropped on another card in a column
      let destStatus = '';
      let destIdx = -1;
      for (const status of STATUSES) {
        const idx = grouped[status.key].findIndex((t) => t.id === over.id);
        if (idx !== -1) {
          destStatus = status.key;
          destIdx = idx;
          break;
        }
      }
      if (!destStatus) return;
      // Remove from old status, insert into new status at destIdx
      let newTasks = tasks.filter((t) => t.id !== active.id);
      const movedTask = { ...activeTask, status: destStatus };
      const destTasks = grouped[destStatus].slice();
      destTasks.splice(destIdx, 0, movedTask);
      // Reorder all in dest
      const updatePromises = [];
      for (let i = 0; i < destTasks.length; i++) {
        destTasks[i].order = i;
        updatePromises.push(updateTaskStatusAndOrder({ variables: { id: destTasks[i].id, status: destStatus, order: i } }));
      }
      // Merge back
      newTasks = newTasks.filter((t) => t.status !== destStatus).concat(destTasks);
      setTasks(newTasks);
      toast.promise(
        Promise.all(updatePromises),
        {
          loading: 'Updating task order...',
          success: 'Task order updated!',
          error: 'Failed to update order',
        }
      );
    }
  };

  const handleDragOver = (event: any) => {
    const { over } = event;
    if (over && STATUSES.some((s) => s.key === over.id)) {
      setOverColumn(over.id as string);
    } else {
      setOverColumn(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Task Board</h2>
        <div className="text-sm text-gray-600">
          {tasks.length} tasks from active epics
        </div>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-16">
          <span className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      ) : tasks.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          onDragStart={({ active }) => setActiveId(active.id as string)}
          onDragOver={handleDragOver}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {STATUSES.map((status) => (
              <KanbanColumn
                key={status.key}
                status={status.key}
                label={status.label}
                color={status.color}
                border={status.border}
                isOver={overColumn === status.key}
              >
                {grouped[status.key].map((task) => (
                  <KanbanTaskCard
                    key={task.id}
                    task={task}
                    isDragging={activeId === task.id}
                  />
                ))}
              </KanbanColumn>
            ))}
          </div>
          <DragOverlay>
            {activeId ? (
              (() => {
                const task = tasks.find((t) => t.id === activeId);
                return task ? <KanbanTaskCard task={task} isDragging /> : null;
              })()
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks Found</h3>
            <p className="text-gray-600">There are no tasks in active epics for this project. Create some epics and tasks to get started.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard; 