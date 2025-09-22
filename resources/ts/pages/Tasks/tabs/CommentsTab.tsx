import React, { useState } from 'react';
import { useQuery, useMutation, gql } from '@apollo/client';

interface CommentsTabProps {
  taskId: string;
}

const TASK_COMMENTS_QUERY = gql`
  query TaskComments($taskId: ID!) {
    taskComments(task_id: $taskId) {
      id
      content
      created_at
      user {
        id
        name
      }
    }
  }
`;

const ADD_TASK_COMMENT_MUTATION = gql`
  mutation AddTaskComment($taskId: ID!, $content: String!) {
    addTaskComment(task_id: $taskId, content: $content) {
      id
      content
      created_at
      user {
        id
        name
      }
    }
  }
`;

const CommentsTab: React.FC<CommentsTabProps> = ({ taskId }) => {
  const [comment, setComment] = useState('');
  const { data, loading, error, refetch } = useQuery(TASK_COMMENTS_QUERY, { variables: { taskId } });
  const [addComment, { loading: adding }] = useMutation(ADD_TASK_COMMENT_MUTATION);

  const handlePost = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await addComment({ variables: { taskId, content: comment } });
    setComment('');
    refetch();
  };

  const comments = data?.taskComments || [];

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Comments</h3>
      <div className="space-y-4 mb-6">
        {loading ? (
          <div className="text-gray-400 text-sm">Loading comments...</div>
        ) : error ? (
          <div className="text-red-500 text-sm">Failed to load comments.</div>
        ) : comments.length === 0 ? (
          <div className="text-gray-400 text-sm">No comments yet.</div>
        ) : (
          comments.map((c: any) => (
            <div key={c.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-gray-700">{c.user?.name || 'Unknown'}</span>
                <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString()}</span>
              </div>
              <div className="text-gray-800 text-sm">{c.content}</div>
            </div>
          ))
        )}
      </div>
      <form className="flex flex-col gap-2">
        <textarea
          className="w-full px-4 py-2 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white placeholder-gray-400 resize-none"
          rows={3}
          placeholder="Add a comment..."
          value={comment}
          onChange={e => setComment(e.target.value)}
          disabled={adding}
        />
        <div className="flex justify-end">
          <button
            type="button"
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            disabled={!comment.trim() || adding}
            onClick={handlePost}
          >
            {adding ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommentsTab; 