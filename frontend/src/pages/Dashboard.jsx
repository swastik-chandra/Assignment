import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/');
      } else {
        setError('Failed to fetch tasks.');
      }
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { title, description, status: 'PENDING' });
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (err) {
      setError('Failed to create task.');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError('Failed to delete task.');
    }
  };

  const toggleStatus = async (task) => {
    try {
      const newStatus = task.status === 'PENDING' ? 'COMPLETED' : 'PENDING';
      await api.put(`/tasks/${task.id}`, { ...task, status: newStatus });
      fetchTasks();
    } catch (err) {
      setError('Failed to update task.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Your Tasks</h2>
        <button onClick={logout} className="btn-logout">Logout</button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form className="task-form" onSubmit={handleCreateTask}>
        <div className="flex-gap" style={{ marginBottom: '1rem' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <input 
              type="text" 
              placeholder="Task Title" 
              required 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
            />
          </div>
          <div className="form-group" style={{ flex: 2, marginBottom: 0 }}>
            <input 
              type="text" 
              placeholder="Task Description" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Add Task</button>
        </div>
      </form>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task.id} className="task-card">
            <div className="task-info">
              <h3>{task.title}</h3>
              <p>{task.description}</p>
            </div>
            <div className="task-actions flex-gap">
              <span className={`badge badge-${task.status.toLowerCase()}`}>{task.status}</span>
              <button onClick={() => toggleStatus(task)} className="btn-logout btn-sm">
                Toggle
              </button>
              <button onClick={() => handleDeleteTask(task.id)} className="btn-logout btn-delete btn-sm">
                Delete
              </button>
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
            No tasks found. Create one above!
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
