import { useState, useEffect } from 'react';
import { Trash2, Edit2, Check, X } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
}

// API configuration - change this to your backend URL when ready
const API_URL = 'http://localhost:3000/api/tasks';

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [editId, setEditId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editDesc, setEditDesc] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Fetch all tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError('Backend not connected. Using local mode.');
      // Fallback to sample data when backend isn't available
      setTasks([
        { id: 1, title: 'Sample Task 1', description: 'This is a sample task' },
        { id: 2, title: 'Sample Task 2', description: 'Another example task' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (): Promise<void> => {
    if (!newTitle.trim()) return;
    
    setLoading(true);
    setError('');
    
    const newTask = {
      title: newTitle,
      description: newDesc
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTask),
      });

      if (!response.ok) throw new Error('Failed to create task');
      
      const createdTask = await response.json();
      setTasks([...tasks, createdTask]);
      setNewTitle('');
      setNewDesc('');
    } catch (err) {
      setError('Failed to create task. Backend not connected.');
      // Fallback: add locally with temporary ID
      const localTask: Task = {
        id: Date.now(),
        ...newTask
      };
      setTasks([...tasks, localTask]);
      setNewTitle('');
      setNewDesc('');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number): Promise<void> => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete task');
      
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      setError('Failed to delete task. Backend not connected.');
      // Fallback: delete locally
      setTasks(tasks.filter(t => t.id !== id));
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (task: Task): void => {
    setEditId(task.id);
    setEditTitle(task.title);
    setEditDesc(task.description);
  };

  const handleUpdate = async (): Promise<void> => {
    if (!editId) return;
    
    setLoading(true);
    setError('');
    
    const updatedTask = {
      title: editTitle,
      description: editDesc
    };

    try {
      const response = await fetch(`${API_URL}/${editId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) throw new Error('Failed to update task');
      
      setTasks(tasks.map(t => 
        t.id === editId ? { ...t, ...updatedTask } : t
      ));
      setEditId(null);
    } catch (err) {
      setError('Failed to update task. Backend not connected.');
      // Fallback: update locally
      setTasks(tasks.map(t => 
        t.id === editId ? { ...t, ...updatedTask } : t
      ));
      setEditId(null);
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = (): void => {
    setEditId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">Task Manager</h1>
        
        {/* Error message */}
        {error && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6 rounded">
            <p className="font-medium">⚠️ {error}</p>
            <p className="text-sm mt-1">Running in local mode. Connect your backend at: {API_URL}</p>
          </div>
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="text-center mb-6">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
        
        {/* Create Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Add New Task</h2>
          <div className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Task title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>
            <div>
              <textarea
                placeholder="Task description"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none disabled:bg-gray-100"
              />
            </div>
            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {tasks.map(task => (
            <div key={task.id} className="bg-white rounded-lg shadow-md p-6">
              {editId === task.id ? (
                // Edit Mode
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    disabled={loading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                  <textarea
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    disabled={loading}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none disabled:bg-gray-100"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdate}
                      disabled={loading}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                    >
                      <Check size={18} />
                      {loading ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      onClick={cancelEdit}
                      disabled={loading}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">{task.title}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(task)}
                        disabled={loading}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        disabled={loading}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-600">{task.description}</p>
                </>
              )}
            </div>
          ))}
        </div>

        {tasks.length === 0 && !loading && (
          <div className="text-center text-gray-500 py-12">
            <p className="text-xl">No tasks yet. Create your first task above!</p>
          </div>
        )}
      </div>
    </div>
  );
}