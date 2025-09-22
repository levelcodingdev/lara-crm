import React, { useRef, useState, useEffect } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router';

const NOTIFICATIONS_QUERY = gql`
  query Notifications($user_id: ID!) {
    notifications(user_id: $user_id) {
      id
      message
      read_at
      created_at
      sender { id name }
      project { id name }
    }
  }
`;

const MARK_ALL_AS_READ_MUTATION = gql`
  mutation MarkAllNotificationsAsRead($user_id: ID!) {
    markAllNotificationsAsRead(user_id: $user_id)
  }
`;

const NotificationsDropdown: React.FC = () => {
  const user = useAuthStore(state => state.user);
  const { data, loading, refetch } = useQuery(NOTIFICATIONS_QUERY, {
    variables: { user_id: user?.id },
    skip: !user?.id,
    fetchPolicy: 'network-only',
  });
  const notifications = data?.notifications || [];
  const unread = notifications.filter((n: any) => !n.read_at);
  const read = notifications.filter((n: any) => n.read_at);
  const unreadCount = unread.length;

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [markAllAsRead, { loading: marking }] = useMutation(MARK_ALL_AS_READ_MUTATION, {
    onCompleted: () => refetch(),
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleMarkAllAsRead = async () => {
    if (!user?.id || unreadCount === 0) return;
    await markAllAsRead({ variables: { user_id: user.id } });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 relative cursor-pointer"
        onClick={() => setOpen((o) => !o)}
        aria-label="Show notifications"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 flex items-center justify-center h-5 w-5 rounded-full bg-red-500 text-white text-xs font-bold ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-96 rounded-xl shadow-2xl bg-white ring-1 ring-gray-100 ring-opacity-5 py-0 z-50 animate-fade-in border border-gray-200">
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50 rounded-t-xl">
            <span className="font-semibold text-gray-900 text-base">Notifications</span>
            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {unreadCount} unread
            </span>
            <button
              className="ml-auto text-xs text-blue-600 hover:underline font-medium px-2 py-1 rounded transition-all hover:bg-blue-50 disabled:opacity-60"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || marking}
            >
              {marking ? 'Marking...' : 'Mark all as read'}
            </button>
          </div>
          {loading ? (
            <div className="p-6 text-center text-gray-500">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No notifications</div>
          ) : (
            <ul className="max-h-96 overflow-y-auto divide-y divide-gray-100">
              {notifications.map((n: any) => (
                <li key={n.id} className={`px-4 py-3 text-sm ${!n.read_at ? 'bg-blue-50' : ''}`}>
                  <div className="font-semibold text-gray-800 mb-1">{n.sender?.name || 'System'}</div>
                  <div className="text-gray-700 mb-1" dangerouslySetInnerHTML={{ __html: n.message }} />
                  {n.project && (
                    <Link to={`/projects/${n.project.id}`} className="text-blue-600 hover:underline text-xs">View Project</Link>
                  )}
                  <div className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationsDropdown; 