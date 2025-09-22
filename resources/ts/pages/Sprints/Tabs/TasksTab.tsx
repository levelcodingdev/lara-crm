import React, { useState } from "react";
import { gql, useQuery, useMutation } from "@apollo/client";
import DeleteTaskModal from "../../Epics/components/DeleteTaskModal";
import NewTaskModal from "../../Epics/components/NewTaskModal";
import TaskCard from "../../Epics/components/TaskCard";

const TASKS_QUERY = gql`
  query GetTasks($sprintId: ID!, $status: String) {
    tasksBySprint(sprintId: $sprintId, status: $status) {
      id
      project_id
      title
      short_description
      description
      priority
      estimated_hours
      due_date
      status
      created_at
      completed_at
      owner {
        id
        name
      }
      assignee {
        id
        name
      }
      sprint {
        id
        project_id
        name
      }
    }
  }
`;

const DELETE_TASK_MUTATION = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id)
  }
`;

const TasksTab: React.FC<{ sprint: any }> = ({ sprint }) => {
  const statusOptions = [
      { label: "All", value: undefined },
      { label: "To Do", value: "todo" },
      { label: "In Progress", value: "in_progress" },
      { label: "Review", value: "review" },
      { label: "Done", value: "done" },
  ];
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteTask, { loading: deleting }] = useMutation(DELETE_TASK_MUTATION);

  const { data, loading, error, refetch } = useQuery(TASKS_QUERY, {
    variables: { 
      sprintId: sprint.id,
      status: status 
    },
    skip: !sprint?.id
  });

  const handleTaskCreated = () => {
    refetch();
  };

  const handleDelete = async () => {
    if (!deleteTaskId) return;
    await deleteTask({ variables: { id: deleteTaskId } });
    setIsDeleteModalOpen(false);
    setDeleteTaskId(null);
    refetch();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      case 'done': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const tasks = data?.tasksBySprint || [];

  return <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Tasks</h3>
          <p className="text-gray-600 mt-1">Manage your tasks right here</p>
        </div>
        <div className="flex items-center space-x-2">
          {statusOptions.map(opt => (
                <button
                    key={opt.label}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${status === opt.value || (status === undefined && opt.value === undefined) ? "bg-gray-100 text-gray-700" : "text-gray-600 hover:bg-gray-50"}`}
                    onClick={() => setStatus(opt.value)}
                >
                    {opt.label}
                </button>
            ))}
          <button
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              onClick={() => setIsNewTaskModalOpen(true)}
          >
              + Add Task
          </button>
        </div>

      </div>

      <div className="space-y-6">
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No tasks found. Create your first task to get started!</p>
          </div>
        ) : (
          tasks.map((task: any) => (
            <TaskCard 
              key={task.id} 
              task={task}
              onDelete={() => { setDeleteTaskId(task.id); setIsDeleteModalOpen(true); }}
            />
          ))
        )}
      </div>

      <NewTaskModal
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        epic={sprint.epic}
        sprint={sprint}
        onTaskCreated={handleTaskCreated}
      />
      <DeleteTaskModal
        isOpen={isDeleteModalOpen}
        onConfirm={handleDelete}
        onCancel={() => { setIsDeleteModalOpen(false); setDeleteTaskId(null); }}
        loading={deleting}
      />
  </div>;
};

export default TasksTab; 