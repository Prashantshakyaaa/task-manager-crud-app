import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    
    try {
      await axios.post('/api/tasks', newTask);
      setNewTask({ title: '', description: '' });
      fetchTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`/api/tasks/${taskId}`);
      fetchTasks();
      if (selectedTask === taskId) {
        setSelectedTask(null);
        setComments({});
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const toggleTask = async (task) => {
    try {
      await axios.put(`/api/tasks/${task.id}`, {
        ...task,
        completed: !task.completed
      });
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const startEdit = (task) => {
    setEditingTask(task.id);
    setEditForm({ title: task.title, description: task.description });
  };

  const saveEdit = async (taskId) => {
    try {
      await axios.put(`/api/tasks/${taskId}`, editForm);
      setEditingTask(null);
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditForm({ title: '', description: '' });
  };

  const fetchComments = async (taskId) => {
    try {
      const response = await axios.get(`/api/comments/${taskId}`);
      setComments({ ...comments, [taskId]: response.data });
      setSelectedTask(taskId);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const addComment = async (taskId) => {
    if (!newComment.trim()) return;
    
    try {
      await axios.post('/api/comments', {
        content: newComment,
        task_id: taskId
      });
      setNewComment('');
      fetchComments(taskId);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const deleteComment = async (commentId, taskId) => {
    try {
      await axios.delete(`/api/comments/${commentId}`);
      fetchComments(taskId);
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const startEditComment = (comment) => {
    setEditingComment(comment.id);
    setEditCommentText(comment.content);
  };

  const saveEditComment = async (commentId, taskId) => {
    try {
      await axios.put(`/api/comments/${commentId}`, {
        content: editCommentText
      });
      setEditingComment(null);
      setEditCommentText('');
      fetchComments(taskId);
    } catch (error) {
      console.error('Error updating comment:', error);
    }
  };

  const cancelEditComment = () => {
    setEditingComment(null);
    setEditCommentText('');
  };

  return (
    <div className="App">
      <h1>Task Manager</h1>
      
      <div className="task-form">
        <h2>Add New Task</h2>
        <form onSubmit={createTask}>
          <input
            type="text"
            placeholder="Task title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          />
          <textarea
            placeholder="Task description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
          />
          <button type="submit">Add Task</button>
        </form>
      </div>

      <div className="tasks-container">
        <h2>Tasks</h2>
        {tasks.map(task => (
          <div key={task.id} className={`task ${task.completed ? 'completed' : ''}`}>
            {editingTask === task.id ? (
              <div className="edit-form">
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                />
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
                <div className="edit-actions">
                  <button onClick={() => saveEdit(task.id)} className="save">Save</button>
                  <button onClick={cancelEdit} className="cancel">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <div className="task-actions">
                    <button onClick={() => toggleTask(task)}>
                      {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                    </button>
                    <button onClick={() => startEdit(task)} className="edit">
                      Edit
                    </button>
                    <button onClick={() => fetchComments(task.id)}>
                      View Comments
                    </button>
                    <button onClick={() => deleteTask(task.id)} className="delete">
                      Delete
                    </button>
                  </div>
                </div>
                <p>{task.description}</p>
              </>
            )}
            
            {selectedTask === task.id && (
              <div className="comments-section">
                <h4>Comments</h4>
                <div className="add-comment">
                  <input
                    type="text"
                    placeholder="Add a comment"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <button onClick={() => addComment(task.id)}>Add Comment</button>
                </div>
                <div className="comments-list">
                  {comments[task.id]?.map(comment => (
                    <div key={comment.id} className="comment">
                      {editingComment === comment.id ? (
                        <div className="edit-comment">
                          <input
                            type="text"
                            value={editCommentText}
                            onChange={(e) => setEditCommentText(e.target.value)}
                          />
                          <div className="comment-edit-actions">
                            <button onClick={() => saveEditComment(comment.id, task.id)} className="save-comment">Save</button>
                            <button onClick={cancelEditComment} className="cancel-comment">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <span>{comment.content}</span>
                          <div className="comment-actions">
                            <button onClick={() => startEditComment(comment)} className="edit-comment-btn">Edit</button>
                            <button onClick={() => deleteComment(comment.id, task.id)} className="delete-comment">Delete</button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;