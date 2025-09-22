import React from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { gql, useMutation, useQuery } from "@apollo/client";
import toast from "react-hot-toast";
import Modal from "../../../components/Modal";

const UPDATE_TASK_MUTATION = gql`
  mutation UpdateTask($id: ID!, $input: TaskUpdateInput!) {
    updateTask(id: $id, input: $input) {
      id
      title
      short_description
      description
      priority
      estimated_hours
      due_date
      status
      assignee_id
      sprint_id
    }
  }
`;

const PROJECT_USERS_QUERY = gql`
  query ProjectUsers($projectId: ID!) {
    projectUsers(projectId: $projectId) {
      id
      name
      email
    }
  }
`;

const SPRINTS_QUERY = gql`
  query Sprints($epicId: ID!) {
    sprints(epicId: $epicId) {
      id
      name
      status
    }
  }
`;

const schema = yup.object({
  title: yup.string().required("Task title is required"),
  short_description: yup.string().nullable().default(null),
  estimated_hours: yup.number().nullable().min(0, "Hours must be positive").default(null),
  priority: yup.string().oneOf(["low", "medium", "high", "critical"]).required(),
  due_date: yup.string().nullable().default(null),
  assignee_id: yup.string().nullable().default(null),
  sprint_id: yup.string().nullable().default(null),
});

type FormValues = {
  title: string;
  short_description: string | null;
  estimated_hours: number | null;
  priority: "low" | "medium" | "high" | "critical";
  due_date: string | null;
  assignee_id: string | null;
  sprint_id: string | null;
};

interface EditTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: any;
  epic?: any;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({ isOpen, onClose, task, epic }) => {
  const [updateTask, { loading }] = useMutation(UPDATE_TASK_MUTATION);

  // Debug log for props and computed IDs
  const epicId = epic?.id || task.epic?.id;
  const projectId = epic?.project_id || task.project_id || task.project?.id;
  console.log({ epic, task, epicId, projectId });

  const { data: sprintsData, loading: sprintsLoading } = useQuery(SPRINTS_QUERY, {
    variables: { epicId },
    skip: !epicId,
  });

  const { data: projectUsersData, loading: usersLoading } = useQuery(PROJECT_USERS_QUERY, {
    variables: { projectId },
    skip: !projectId,
  });

  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting }, 
    reset,
    watch 
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: task.title || "",
      short_description: task.short_description || "",
      estimated_hours: task.estimated_hours ?? null,
      priority: task.priority || "medium",
      due_date: task.due_date || "",
      assignee_id: (task.assignee?.id || task.assignee_id || ""),
      sprint_id: task.sprint?.id || "",
    },
  });

  const watchedPriority = watch("priority");

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low": return "text-green-600 bg-green-50 border-green-200";
      case "medium": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "high": return "text-orange-600 bg-orange-50 border-orange-200";
      case "critical": return "text-red-600 bg-red-50 border-red-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  React.useEffect(() => {
    if (isOpen) {
      reset({
        title: task.title || "",
        short_description: task.short_description || "",
        estimated_hours: task.estimated_hours ?? null,
        priority: task.priority || "medium",
        due_date: task.due_date || "",
        assignee_id: (task.assignee?.id || task.assignee_id || ""),
        sprint_id: task.sprint?.id || "",
      });
    }
  }, [isOpen, task, reset]);

  const onSubmit = async (data: FormValues) => {
    try {
      await updateTask({
        variables: {
          id: task.id,
          input: {
            ...data,
            estimated_hours: data.estimated_hours,
            due_date: data.due_date || null,
            assignee_id: data.assignee_id || null,
            sprint_id: data.sprint_id || null,
          },
        },
      });
      toast.success("Task updated successfully!");
      reset(data);
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to update task");
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!epicId || !projectId || sprintsLoading || usersLoading) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div className="flex justify-center items-center py-16">
          <span className="inline-block w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></span>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="w-full max-w-lg">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Edit Task</h2>
          <p className="text-gray-600 mt-1">Update the task details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                {...register("title")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm placeholder-gray-400 transition-all duration-200 hover:bg-white/70"
                placeholder="Enter task title"
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Short Description
              </label>
              <textarea
                {...register("short_description")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm placeholder-gray-400 transition-all duration-200 hover:bg-white/70 resize-none"
                rows={2}
                placeholder="Brief description of the task"
              />
              {errors.short_description && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.short_description.message}
                </p>
              )}
            </div>
          </div>

          {/* Task Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority <span className="text-red-500">*</span>
              </label>
              <select
                {...register("priority")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical Priority</option>
              </select>
              {errors.priority && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.priority.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estimated Hours
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                {...register("estimated_hours", { valueAsNumber: true })}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
                placeholder="0.0"
              />
              {errors.estimated_hours && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.estimated_hours.message}
                </p>
              )}
            </div>
          </div>

          {/* Assignment */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assignee
              </label>
              <select
                {...register("assignee_id")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
              >
                <option value="">Select assignee</option>
                {projectUsersData?.projectUsers?.map((user: any) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              {errors.assignee_id && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.assignee_id.message}
                </p>
              )}
              {projectUsersData?.projectUsers?.length === 0 && (
                <p className="text-yellow-600 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  No team members assigned to this project
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sprint
              </label>
              <select
                {...register("sprint_id")}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
              >
                <option value="">Select sprint</option>
                {sprintsData?.sprints?.map((sprint: any) => (
                  <option key={sprint.id} value={sprint.id}>
                    {sprint.name} ({sprint.status})
                  </option>
                ))}
              </select>
              {errors.sprint_id && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.sprint_id.message}
                </p>
              )}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date
            </label>
            <input
              type="date"
              {...register("due_date")}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/50 backdrop-blur-sm transition-all duration-200 hover:bg-white/70"
            />
            {errors.due_date && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.due_date.message}
              </p>
            )}
          </div>

          {/* Priority Preview */}
          <div className={`p-4 rounded-lg border ${getPriorityColor(watchedPriority)}`}>
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">
                {watchedPriority.charAt(0).toUpperCase() + watchedPriority.slice(1)} Priority Task
              </span>
            </div>
            <p className="text-sm mt-1 opacity-80">
              This task will be marked as {watchedPriority} priority and will appear in the corresponding priority queue.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center space-x-2 shadow-lg hover:shadow-xl"
              disabled={isSubmitting || loading}
            >
              {isSubmitting || loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default EditTaskModal;
