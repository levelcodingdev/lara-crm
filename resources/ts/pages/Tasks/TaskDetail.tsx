import { useQuery, useMutation, gql } from '@apollo/client';
import { useParams, Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import TaskTabs from './TaskTabs';
import CommentsTab from './tabs/CommentsTab';

const TASK_QUERY = gql`
  query Task($id: ID!) {
    task(id: $id) {
      id
      title
      short_description
      description
      priority
      estimated_hours
      due_date
      status
      owner { id name }
      assignee { id name }
      sprint { id name }
      project { id name id }
      created_at
      updated_at
      epic {
        id
        name
      }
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
      assignee { id name }
      sprint { id name }
      updated_at
    }
  }
`;

const schema = yup.object({
  title: yup.string().required('Task title is required'),
  short_description: yup.string().nullable().transform((v, o) => v === '' || v === undefined ? null : v),
  description: yup.string().nullable().transform((v, o) => v === '' || v === undefined ? null : v),
  priority: yup.string().oneOf(['low', 'medium', 'high', 'critical']).required(),
  estimated_hours: yup.number().nullable().transform((v, o) => v === undefined ? null : v).min(0, 'Hours must be positive'),
  due_date: yup.string().nullable().transform((v, o) => v === '' || v === undefined ? null : v),
  status: yup.string().oneOf(['todo', 'in_progress', 'review', 'done']).required(),
  assignee_id: yup.string().nullable().transform((v, o) => v === '' || v === undefined ? null : v),
});

type FormValues = {
  title: string;
  short_description: string | null;
  description: string | null;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimated_hours: number | null;
  due_date: string | null;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  assignee_id: string | null;
};

const FIELD_LABELS: Record<keyof FormValues, string> = {
  title: 'Title',
  short_description: 'Short Description',
  description: 'Description',
  priority: 'Priority',
  estimated_hours: 'Estimated Hours',
  due_date: 'Due Date',
  status: 'Status',
  assignee_id: 'Assignee',
};

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];
const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
];

const FIELD_ICONS: Record<string, React.ReactNode> = {
  title: <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>,
  short_description: <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>,
  description: <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h4l2-2h6a2 2 0 012 2v12a2 2 0 01-2 2z" /></svg>,
  priority: <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3" /></svg>,
  estimated_hours: <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" /></svg>,
  due_date: <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  status: <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" /></svg>,
  assignee_id: <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
};

const ToolbarButton: React.FC<{ onClick: () => void; active?: boolean; label: string; icon: React.ReactNode }> = ({ onClick, active, label, icon }) => (
  <button
    type="button"
    className={`px-2 py-1 rounded ${active ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'} transition-all duration-150`}
    onMouseDown={e => { e.preventDefault(); onClick(); }}
    title={label}
  >
    {icon}
  </button>
);

const TaskDetail: React.FC = () => {
  const { id } = useParams();
  const { data, loading, error, refetch } = useQuery(TASK_QUERY, { variables: { id } });
  const task = data?.task;
  const projectId = task?.project?.id;

  const { data: usersData } = useQuery(PROJECT_USERS_QUERY, {
    variables: { projectId },
    skip: !projectId,
  });
  const users = usersData?.projectUsers || [];

  const [updateTask, { loading: updating }] = useMutation(UPDATE_TASK_MUTATION);

  const [editingField, setEditingField] = useState<keyof FormValues | null>(null);
  const [justSavedField, setJustSavedField] = useState<keyof FormValues | null>(null);
  const [activeTab, setActiveTab] = useState('time');

  // Helper to coerce undefined to null for nullable fields
  function normalizeTaskToFormValues(task: any): FormValues {
    return {
      title: typeof task.title === 'string' ? task.title : '',
      short_description: typeof task.short_description === 'string' ? task.short_description : null,
      description: typeof task.description === 'string' ? task.description : null,
      priority: (task.priority === 'low' || task.priority === 'medium' || task.priority === 'high' || task.priority === 'critical') ? task.priority : 'medium',
      estimated_hours: typeof task.estimated_hours === 'number' ? task.estimated_hours : null,
      due_date: typeof task.due_date === 'string' ? task.due_date : null,
      status: (task.status === 'todo' || task.status === 'in_progress' || task.status === 'review' || task.status === 'done') ? task.status : 'todo',
      assignee_id: typeof task.assignee?.id === 'string' ? task.assignee.id : null,
    };
  }

  const { register, handleSubmit, setValue, getValues, formState: { errors, isDirty, isSubmitting }, reset, watch } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: task ? normalizeTaskToFormValues(task) : {
      title: '',
      short_description: null,
      description: null,
      priority: 'medium',
      estimated_hours: null,
      due_date: null,
      status: 'todo',
      assignee_id: null,
    },
  });

  // Keep form in sync with task data
  useEffect(() => {
    if (task) {
      reset(normalizeTaskToFormValues(task));
    }
  }, [task, reset]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Failed to load task.</div>;
  if (!task) return <div className="p-8 text-center">Task not found.</div>;

  // Breadcrumbs logic
  const breadcrumbs = [
    { label: 'Projects', to: '/projects' },
    task.project && { label: `PROJ-${String(task.project.id).padStart(3, '0')}`, to: `/project/${task.project.id}` },
    task.epic && { label: `EPIC-${String(task.epic.id).padStart(3, '0')}`, to: `/epics/${task.epic.id}` },
    task.sprint && { label: `SPRINT-${String(task.sprint.id).padStart(3, '0')}`, to: `/sprints/${task.sprint.id}` },
    { label: `TASK-${String(task.id).padStart(3, '0')}` }
  ].filter(Boolean);

  const onSaveField = async (field: keyof FormValues) => {
    const values = getValues();
    // Cast empty string fields to null for nullable fields
    const input = {
      ...values,
      short_description: values.short_description === '' ? null : values.short_description,
      description: values.description === '' ? null : values.description,
      due_date: values.due_date === '' ? null : values.due_date,
      assignee_id: values.assignee_id === '' ? null : values.assignee_id,
    };
    try {
      await updateTask({ variables: { id: task.id, input: { [field]: input[field] } } });
      toast.success(`${FIELD_LABELS[field]} updated!`);
      setEditingField(null);
      setJustSavedField(field);
      refetch();
    } catch (err: any) {
      toast.error(err.message || `Failed to update ${FIELD_LABELS[field]}`);
    }
  };

  const onCancelField = (field: keyof FormValues) => {
    // Reset the field to the original value from task
    if (task) {
      setValue(field, (task as any)[field] ?? (field === 'estimated_hours' ? null : ''));
    }
    setEditingField(null);
  };

  // Helper to render each field
  const renderField = (field: keyof typeof FIELD_LABELS) => {
    const value = watch(field);
    const errorMsg = errors[field]?.message as string | undefined;
    const isEditing = editingField === field;
    const isJustSaved = justSavedField === field;
    let input: React.ReactNode = null;
    if (isEditing) {
      switch (field) {
        case 'title':
        case 'short_description':
          input = (
            <input
              {...register(field)}
              className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400"
              autoFocus
            />
          );
          break;
        case 'description':
          input = (
            <div className="ckeditor-editor-wrapper">
              <CKEditor
                editor={ClassicEditor as any}
                data={typeof value === 'string' ? value : ''}
                onChange={(event: any, editor: any) => {
                  const data = editor.getData();
                  setValue('description', data, { shouldDirty: true });
                }}
                config={{
                  toolbar: [
                    'heading', '|', 'bold', 'italic', 'underline', 'bulletedList', 'numberedList', 'link', 'undo', 'redo'
                  ]
                }}
              />
              {errorMsg && <p className="text-red-500 text-xs mt-1">{errorMsg}</p>}
            </div>
          );
          break;
        case 'priority':
          input = (
            <select {...register('priority')} className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white">
              {PRIORITY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          );
          break;
        case 'status':
          input = (
            <select {...register('status')} className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white">
              {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          );
          break;
        case 'estimated_hours':
          input = (
            <input type="number" step="0.5" min="0" {...register('estimated_hours', { valueAsNumber: true })} className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white" autoFocus />
          );
          break;
        case 'due_date':
          input = (
            <input type="date" {...register('due_date')} className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white" autoFocus />
          );
          break;
        case 'assignee_id':
          input = (
            <select {...register('assignee_id')} className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white" autoFocus>
              <option value="">Select assignee</option>
              {users.map((user: any) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          );
          break;
        default:
          input = null;
      }
    } else {
      if (field === 'description') {
        return (
          <div className="mb-6 flex items-start gap-3 group cursor-pointer" onClick={() => setEditingField(field)}>
            <div className="flex-1">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">{FIELD_ICONS[field]}</div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-500 mb-1 select-none">
                      {FIELD_LABELS[field]}
                    </label>
                    <div
                      className={`text-base prose max-w-none ${typeof value !== 'string' || !value || value.trim() === '' || value === '<p></p>' ? 'text-gray-400' : 'text-gray-900'}`}
                      style={{ minHeight: 64 }}
                      dangerouslySetInnerHTML={{ __html: typeof value === 'string' && value.trim() !== '' && value !== '<p></p>' ? value : '<span>Please add description...</span>' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }
    }
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1 cursor-pointer" onClick={() => setEditingField(field)}>
          {FIELD_LABELS[field]}
        </label>
        {isEditing ? (
          <div>
            {input}
            <div className="flex gap-2 mt-2">
              <button type="button" className="px-4 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60" onClick={() => onSaveField(field)} disabled={isSubmitting || updating}>
                Save
              </button>
              <button type="button" className="px-4 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={() => onCancelField(field)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between group">
            <span
              className="text-gray-900 text-base cursor-pointer hover:bg-blue-50 rounded px-1 transition"
              onClick={() => setEditingField(field)}
            >
              {field === 'priority' ? PRIORITY_OPTIONS.find(opt => opt.value === value)?.label :
                field === 'status' ? STATUS_OPTIONS.find(opt => opt.value === value)?.label :
                field === 'assignee_id' ? (users.find((u: any) => u.id === value)?.name || '-') :
                field === 'due_date' && value ? new Date(value).toLocaleDateString() :
                value || <span className="text-gray-400">-</span>}
            </span>
            <button type="button" className="ml-2 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setEditingField(field)}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11l6 6M4 7v13a2 2 0 002 2h13a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2z" /></svg>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full mx-auto p-8 bg-white rounded-xl border border-gray-200">
      {/* Breadcrumbs */}
      <nav className="mb-2 text-xs text-gray-500 flex items-center gap-1 select-none" aria-label="Breadcrumb">
        {breadcrumbs.map((crumb, idx) => (
          <span key={idx} className="flex items-center">
            {crumb.to ? (
              <Link to={crumb.to} className="hover:underline text-blue-600">{crumb.label}</Link>
            ) : (
              <span className="font-semibold text-gray-700">{crumb.label}</span>
            )}
            {idx < breadcrumbs.length - 1 && <span className="mx-1">/</span>}
          </span>
        ))}
      </nav>
      <form className="space-y-2" onSubmit={e => e.preventDefault()}>
        {/* Main Section: Title & Description */}
        <div className="mb-8">
          <div className="mb-6">
            {renderField('title')}
          </div>
          <div>
            {renderField('description')}
          </div>
        </div>
        {/* Task Details Section */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-4 border-b border-gray-200 pb-2 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 014-4h4m0 0V7a4 4 0 00-4-4H7a4 4 0 00-4 4v10a4 4 0 004 4h4" /></svg>
            Task Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('short_description')}
            {renderField('priority')}
            {renderField('status')}
            {renderField('estimated_hours')}
            {renderField('due_date')}
            {renderField('assignee_id')}
          </div>
        </div>
      </form>
      {/* Tabs Section */}
      <TaskTabs task={task} extraTabs={[{ label: 'Comments', value: 'comments', component: <CommentsTab taskId={task.id} /> }]} />
      <div className="text-xs text-gray-400 mt-6">Created: {new Date(task.created_at).toLocaleString()} | Updated: {new Date(task.updated_at).toLocaleString()}</div>
    </div>
  );
};

export default TaskDetail; 