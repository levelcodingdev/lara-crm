import { useQuery, gql } from '@apollo/client';
import { useAuthStore } from './store/authStore';

const MY_ASSIGNED_TASKS = gql`
  query MyAssignedTasks {
    myAssignedTasks {
      id
      title
      status
      priority
      due_date
      project {
        id
        name
      }
    }
  }
`;

const PROJECTS = gql`
  query Projects {
    projects {
      id
      name
      status
      users { id name }
      user { id name }
      created_at
    }
  }
`;

const NOTIFICATIONS = gql`
  query Notifications($userId: ID!) {
    notifications(user_id: $userId) {
      id
      message
      read_at
      created_at
      sender { id name }
    }
  }
`;

const Card: React.FC<{ title: string; children: React.ReactNode; footer?: React.ReactNode }> = ({ title, children, footer }) => (
  <div className="bg-white rounded-lg border border-gray-200 p-5 flex flex-col">
    <h2 className="text-lg font-semibold mb-3 border-b border-gray-100 pb-2 tracking-tight">{title}</h2>
    {children}
    {footer && <div className="mt-3">{footer}</div>}
  </div>
);

function getLastN<T>(arr: T[], n: number, sortKey?: keyof T) {
  if (!arr) return [];
  let sorted = arr;
  if (sortKey) {
    sorted = [...arr].sort((a, b) => {
      if (!a[sortKey] && !b[sortKey]) return 0;
      if (!a[sortKey]) return 1;
      if (!b[sortKey]) return -1;
      return String(b[sortKey]).localeCompare(String(a[sortKey]));
    });
  }
  return sorted.slice(0, n);
}

const App: React.FC = () => {
  const { user } = useAuthStore();
  const { data: tasksData, loading: tasksLoading, error: tasksError } = useQuery(MY_ASSIGNED_TASKS);
  const { data: projectsData, loading: projectsLoading, error: projectsError } = useQuery(PROJECTS);
  const { data: notificationsData, loading: notificationsLoading, error: notificationsError } = useQuery(NOTIFICATIONS, { skip: !user, variables: { userId: user?.id } });

  // Filter tasks to only those not done
  const activeTasks = (tasksData?.myAssignedTasks || []).filter((t: any) => t.status !== 'done');

  // Get last 5 projects (by created_at)
  const lastProjects = getLastN(
    projectsData?.projects || [],
    5,
    'created_at'
  );
  // Get last 5 notifications (unread first, then recent)
  let notifications = notificationsData?.notifications || [];
  notifications = [
    ...notifications.filter((n: any) => !n.read_at),
    ...notifications.filter((n: any) => n.read_at)
  ];
  const lastNotifications = notifications.slice(0, 5);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 tracking-tight">Dashboard</h1>
      <div className="mb-8">
        <Card title="Notifications">
          {notificationsLoading ? (
            <div>Loading notifications...</div>
          ) : notificationsError ? (
            <div className="text-red-600">Error loading notifications.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border-separate border-spacing-0">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 uppercase tracking-wider">
                    <th className="p-2 border-b border-gray-200 text-left">From</th>
                    <th className="p-2 border-b border-gray-200 text-left">Message</th>
                    <th className="p-2 border-b border-gray-200 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {lastNotifications.length === 0 && (
                    <tr><td colSpan={3} className="text-center p-2">No notifications.</td></tr>
                  )}
                  {lastNotifications.map((n: any, idx: number) => (
                    <tr key={n.id} className={
                      `${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} ${!n.read_at ? 'font-semibold' : ''} hover:bg-blue-50 rounded`
                    }>
                      <td className="p-2 border-b border-gray-100 rounded-l-lg">{n.sender?.name || '-'}</td>
                      <td className="p-2 border-b border-gray-100" dangerouslySetInnerHTML={{ __html: n.message }} />
                      <td className="p-2 border-b border-gray-100 rounded-r-lg">{new Date(n.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Tasks Assigned to Me">
          {tasksLoading ? (
            <div>Loading tasks...</div>
          ) : tasksError ? (
            <div className="text-red-600">Error loading tasks.</div>
          ) : (
            <div className="overflow-x-auto max-h-72 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 rounded-lg">
              <table className="min-w-full text-xs border-separate border-spacing-0">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 uppercase tracking-wider">
                    <th className="p-2 border-b border-gray-200 text-left">Title</th>
                    <th className="p-2 border-b border-gray-200 text-left">Project</th>
                    <th className="p-2 border-b border-gray-200 text-left">Priority</th>
                    <th className="p-2 border-b border-gray-200 text-left">Status</th>
                    <th className="p-2 border-b border-gray-200 text-left">Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTasks.length === 0 && (
                    <tr><td colSpan={5} className="text-center p-2">No active tasks assigned.</td></tr>
                  )}
                  {activeTasks.map((task: any, idx: number) => (
                    <tr key={task.id} className={
                      `${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 rounded`
                    }>
                      <td className="p-2 border-b border-gray-100 font-medium rounded-l-lg max-w-[10rem] truncate overflow-hidden whitespace-nowrap">
                        <a href={`/tasks/${task.id}`} className="text-blue-700 hover:underline">
                          {task.title}
                        </a>
                      </td>
                      <td className="p-2 border-b border-gray-100 max-w-[8rem] truncate overflow-hidden whitespace-nowrap">
                        {task.project?.id ? (
                          <a href={`/project/${task.project.id}`} className="text-blue-700 hover:underline">
                            {task.project?.name}
                          </a>
                        ) : (
                          task.project?.name
                        )}
                      </td>
                      <td className="p-2 border-b border-gray-100">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          task.priority === 'high' ? 'bg-red-100 text-red-700' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="p-2 border-b border-gray-100">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          task.status === 'done' ? 'bg-green-100 text-green-700' :
                          task.status === 'review' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="p-2 border-b border-gray-100 rounded-r-lg">{task.due_date || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="My Projects">
          {projectsLoading ? (
            <div>Loading projects...</div>
          ) : projectsError ? (
            <div className="text-red-600">Error loading projects.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs border-separate border-spacing-0">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 uppercase tracking-wider">
                    <th className="p-2 border-b border-gray-200 text-left">Name</th>
                    <th className="p-2 border-b border-gray-200 text-left">Status</th>
                    <th className="p-2 border-b border-gray-200 text-left">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {lastProjects.length === 0 && (
                    <tr><td colSpan={3} className="text-center p-2">No projects found.</td></tr>
                  )}
                  {lastProjects.map((project: any, idx: number) => {
                    let role = '-';
                    if (project.user?.id === user?.id) role = 'Owner';
                    else if (project.users?.some((u: any) => u.id === user?.id)) role = 'Team Member';
                    return (
                      <tr key={project.id} className={
                        `${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 rounded`
                      }>
                        <td className="p-2 border-b border-gray-100 font-medium rounded-l-lg max-w-[12rem] truncate overflow-hidden whitespace-nowrap">{project.name}</td>
                        <td className="p-2 border-b border-gray-100">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            project.status === 'active' ? 'bg-blue-100 text-blue-700' :
                            project.status === 'completed' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="p-2 border-b border-gray-100 rounded-r-lg">{role}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default App;