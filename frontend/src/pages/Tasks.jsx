import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar as CalendarIcon, 
  LayoutGrid, 
  List, 
  Clock, 
  AlertCircle, 
  User as UserIcon, 
  Trash,
  CheckCircle,
  TrendingUp
} from 'lucide-react';

const Tasks = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [view, setView] = useState('kanban'); // 'kanban' | 'table' | 'calendar'
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [filterProject, setFilterProject] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterSearch, setFilterSearch] = useState('');
  
  // Create task modal/form states
  const [showModal, setShowModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    deadline: '',
    status: 'New',
    projectId: '',
    assignedUserId: ''
  });

  const isManagerOrAdmin = ['Manager', 'Admin'].includes(user.role);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Query tasks (Developers can view all or filter, backend supports assignedOnly=true)
      const tasksData = await apiFetch(`/tasks${user.role === 'Developer' ? '?assignedOnly=true' : ''}`);
      setTasks(tasksData);

      const projectsData = await apiFetch('/projects');
      setProjects(projectsData);

      const usersData = await apiFetch('/users');
      setDevelopers(usersData.filter(u => u.role === 'Developer'));
    } catch (err) {
      addToast('Error fetching task details: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.projectId) {
      addToast('Please specify a title and project', 'warning');
      return;
    }

    try {
      const newTask = await apiFetch('/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskForm)
      });
      addToast('Task created successfully', 'success');
      setTasks([newTask, ...tasks]);
      setShowModal(false);
      setTaskForm({
        title: '',
        description: '',
        priority: 'Medium',
        deadline: '',
        status: 'New',
        projectId: '',
        assignedUserId: ''
      });
    } catch (err) {
      addToast('Failed to create task: ' + err.message, 'error');
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      const updated = await apiFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: updated.status } : t));
      addToast(`Task status updated to ${newStatus}`, 'success');
    } catch (err) {
      addToast('Failed to update status: ' + err.message, 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
      setTasks(tasks.filter(t => t.id !== taskId));
      addToast('Task deleted successfully', 'success');
    } catch (err) {
      addToast('Failed to delete task: ' + err.message, 'error');
    }
  };

  // Filter logic
  const filteredTasks = tasks.filter(t => {
    const matchProject = !filterProject || t.projectId === filterProject;
    const matchPriority = !filterPriority || t.priority === filterPriority;
    const matchSearch = !filterSearch || 
      t.title.toLowerCase().includes(filterSearch.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(filterSearch.toLowerCase()));
    return matchProject && matchPriority && matchSearch;
  });

  // Kanban columns configuration
  const columns = [
    { id: 'New', title: 'New', color: 'border-t-4 border-t-purple-400 bg-purple-50/20' },
    { id: 'Assigned', title: 'Assigned', color: 'border-t-4 border-t-blue-400 bg-blue-50/20' },
    { id: 'Working', title: 'Working', color: 'border-t-4 border-t-amber-400 bg-amber-50/20' },
    { id: 'Review', title: 'Review', color: 'border-t-4 border-t-indigo-400 bg-indigo-50/20' },
    { id: 'Completed', title: 'Completed', color: 'border-t-4 border-t-emerald-500 bg-emerald-50/20' },
    { id: 'Cancelled', title: 'Cancelled', color: 'border-t-4 border-t-neutral-400 bg-neutral-50/20' },
  ];

  return (
    <div className="animate-fade-in flex flex-col gap-6 px-6 max-w-7xl mx-auto">
      
      {/* Welcome header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">Task Management</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Organize development workloads, deadlines milestones, and workflow boards.
          </p>
        </div>
        {isManagerOrAdmin && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
          >
            <Plus size={16} /> Create Task
          </button>
        )}
      </div>

      {/* Control panel (Filters + Views switch) */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white border border-neutral-150 p-4 rounded-2xl shadow-sm">
        
        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs w-52 focus:border-purple-500 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-neutral-400" />
            <select 
              value={filterProject} 
              onChange={(e) => setFilterProject(e.target.value)}
              className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
            >
              <option value="">All Projects</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select 
              value={filterPriority} 
              onChange={(e) => setFilterPriority(e.target.value)}
              className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 p-1 rounded-xl">
          <button 
            onClick={() => setView('kanban')}
            className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${view === 'kanban' ? 'bg-white text-purple-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            <LayoutGrid size={15} /> Kanban
          </button>
          <button 
            onClick={() => setView('table')}
            className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${view === 'table' ? 'bg-white text-purple-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            <List size={15} /> Table
          </button>
          <button 
            onClick={() => setView('calendar')}
            className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${view === 'calendar' ? 'bg-white text-purple-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
          >
            <CalendarIcon size={15} /> Calendar
          </button>
        </div>

      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-neutral-500 font-medium">
          Loading tasks list console...
        </div>
      ) : (
        <>
          {/* Empty state */}
          {filteredTasks.length === 0 && (
            <div className="text-center py-20 bg-white border border-neutral-150 rounded-3xl shadow-sm">
              <AlertCircle size={40} className="mx-auto text-neutral-300 mb-3" />
              <h3 className="font-bold text-neutral-800">No tasks found</h3>
              <p className="text-xs text-neutral-450 mt-1">Refine filters or create a new task to get started.</p>
            </div>
          )}

          {/* KANBAN VIEW */}
          {view === 'kanban' && filteredTasks.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
              {columns.map(col => {
                const columnTasks = filteredTasks.filter(t => t.status === col.id);
                return (
                  <div key={col.id} className={`rounded-2xl border border-neutral-150 p-4 flex flex-col gap-3 min-h-[500px] ${col.color}`}>
                    <div className="flex justify-between items-center border-b border-neutral-150 pb-2">
                      <span className="font-bold text-neutral-800 text-xs">{col.title}</span>
                      <span className="bg-neutral-100 text-neutral-600 rounded-full px-2 py-0.5 text-[10px] font-bold">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {columnTasks.map(t => (
                        <div key={t.id} className="bg-white border border-neutral-150 rounded-xl p-3.5 shadow-sm flex flex-col gap-2.5 hover:shadow-md transition-all">
                          <div>
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="font-bold text-neutral-800 text-xs leading-tight">{t.title}</h4>
                              {isManagerOrAdmin && (
                                <button 
                                  onClick={() => handleDeleteTask(t.id)}
                                  className="text-neutral-400 hover:text-red-500 transition-all p-0.5 cursor-pointer"
                                >
                                  <Trash size={12} />
                                </button>
                              )}
                            </div>
                            {t.description && (
                              <p className="text-[10px] text-neutral-450 mt-1 line-clamp-2">{t.description}</p>
                            )}
                          </div>

                          <div className="flex justify-between items-center text-[9px] text-neutral-400">
                            <span className="font-semibold text-neutral-500">
                              {t.Project ? t.Project.name : 'No Project'}
                            </span>
                            {t.deadline && (
                              <span className="flex items-center gap-1">
                                <Clock size={10} /> {t.deadline}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between border-t border-neutral-100 pt-2.5">
                            <div className="flex items-center gap-1.5">
                              <UserIcon size={12} className="text-neutral-450" />
                              <span className="text-[9px] font-semibold text-neutral-500">
                                {t.Assignee ? t.Assignee.username : 'Unassigned'}
                              </span>
                            </div>

                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                              t.priority === 'High' ? 'bg-red-50 text-red-600' :
                              t.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                            }`}>
                              {t.priority}
                            </span>
                          </div>

                          {/* Quick Workflow movement buttons */}
                          <div className="flex justify-end gap-1 border-t border-neutral-50 pt-2">
                            {col.id === 'New' && (
                              <button onClick={() => handleUpdateStatus(t.id, 'Assigned')} className="px-1.5 py-0.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[8px] font-bold rounded cursor-pointer">
                                Assign
                              </button>
                            )}
                            {col.id === 'Assigned' && (
                              <button onClick={() => handleUpdateStatus(t.id, 'Working')} className="px-1.5 py-0.5 bg-amber-500 hover:bg-amber-600 text-white text-[8px] font-bold rounded cursor-pointer">
                                Start Working
                              </button>
                            )}
                            {col.id === 'Working' && (
                              <button onClick={() => handleUpdateStatus(t.id, 'Review')} className="px-1.5 py-0.5 bg-purple-500 hover:bg-purple-600 text-white text-[8px] font-bold rounded cursor-pointer">
                                Submit Review
                              </button>
                            )}
                            {col.id === 'Review' && isManagerOrAdmin && (
                              <>
                                <button onClick={() => handleUpdateStatus(t.id, 'Completed')} className="px-1.5 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[8px] font-bold rounded cursor-pointer">
                                  Approve
                                </button>
                                <button onClick={() => handleUpdateStatus(t.id, 'Working')} className="px-1.5 py-0.5 bg-red-100 hover:bg-red-200 text-red-700 text-[8px] font-bold rounded cursor-pointer">
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TABLE VIEW */}
          {view === 'table' && filteredTasks.length > 0 && (
            <div className="bg-white border border-neutral-150 rounded-3xl shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-150 bg-neutral-50/50 text-[10px] uppercase font-bold text-neutral-450">
                    <th className="py-4 px-6">Task Title</th>
                    <th className="py-4 px-6">Project</th>
                    <th className="py-4 px-6">Assignee</th>
                    <th className="py-4 px-6">Deadline</th>
                    <th className="py-4 px-6">Priority</th>
                    <th className="py-4 px-6">Status</th>
                    {isManagerOrAdmin && <th className="py-4 px-6 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-xs">
                  {filteredTasks.map(t => (
                    <tr key={t.id} className="hover:bg-neutral-50/30 transition-all">
                      <td className="py-4 px-6">
                        <p className="font-bold text-neutral-800">{t.title}</p>
                        {t.description && <p className="text-[10px] text-neutral-400 mt-0.5">{t.description}</p>}
                      </td>
                      <td className="py-4 px-6 text-neutral-600 font-semibold">{t.Project ? t.Project.name : 'N/A'}</td>
                      <td className="py-4 px-6 text-neutral-600">{t.Assignee ? t.Assignee.username : 'Unassigned'}</td>
                      <td className="py-4 px-6 text-neutral-500 font-medium">{t.deadline || 'No Date'}</td>
                      <td className="py-4 px-6">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                          t.priority === 'High' ? 'bg-red-50 text-red-600' :
                          t.priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
                        }`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <select 
                          value={t.status}
                          onChange={(e) => handleUpdateStatus(t.id, e.target.value)}
                          className="py-1 px-2.5 bg-neutral-50 border border-neutral-250 rounded-lg font-semibold text-[11px]"
                        >
                          <option value="New">New</option>
                          <option value="Assigned">Assigned</option>
                          <option value="Working">Working</option>
                          <option value="Review">Review</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      {isManagerOrAdmin && (
                        <td className="py-4 px-6 text-right">
                          <button 
                            onClick={() => handleDeleteTask(t.id)}
                            className="text-neutral-450 hover:text-danger p-2 rounded-xl hover:bg-red-50/50 transition-all cursor-pointer"
                          >
                            <Trash size={15} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CALENDAR VIEW */}
          {view === 'calendar' && filteredTasks.length > 0 && (
            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-6">
              <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-2">
                <CalendarIcon size={18} className="text-purple-600" /> Deadline Planner Timeline
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {/* Visualizing tasks sorted by deadline */}
                {filteredTasks
                  .filter(t => t.deadline)
                  .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
                  .map(t => (
                    <div key={t.id} className="border border-neutral-150 rounded-2xl p-4 bg-neutral-50/50 flex flex-col justify-between gap-3 shadow-sm hover:scale-[1.01] transition-all">
                      <div>
                        <div className="flex justify-between items-center text-[10px] font-bold text-neutral-400 mb-1.5">
                          <span className="flex items-center gap-1">
                            <Clock size={10} /> {t.deadline}
                          </span>
                        </div>
                        <h4 className="font-bold text-neutral-850 text-xs leading-snug">{t.title}</h4>
                        <span className="text-[9px] text-neutral-500 mt-1 block font-semibold">
                          Project: {t.Project ? t.Project.name : 'N/A'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-t border-neutral-150/60 pt-2">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                          t.status === 'Completed' ? 'bg-green-100 text-green-700' :
                          t.status === 'Review' ? 'bg-indigo-100 text-indigo-700' :
                          t.status === 'Working' ? 'bg-amber-100 text-amber-700' : 'bg-neutral-100 text-neutral-700'
                        }`}>
                          {t.status}
                        </span>
                        
                        <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[8px] uppercase">
                          {t.Assignee ? t.Assignee.username.substring(0, 2) : 'Un'}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* CREATE TASK MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-lg p-6 animate-fade-in">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-neutral-900 text-sm">Create New Work Task</h3>
              <button onClick={() => setShowModal(false)} className="text-neutral-400 hover:text-neutral-700 text-xs font-semibold cursor-pointer">
                Close
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase">Task Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="Task title" 
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase">Description</label>
                <textarea 
                  placeholder="Describe task scope..." 
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  rows="3"
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Project Link</label>
                  <select 
                    required
                    value={taskForm.projectId} 
                    onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  >
                    <option value="">Select Project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Assignee Developer</label>
                  <select 
                    value={taskForm.assignedUserId} 
                    onChange={(e) => setTaskForm({ ...taskForm, assignedUserId: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  >
                    <option value="">Unassigned</option>
                    {developers.map(d => (
                      <option key={d.id} value={d.id}>{d.username}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Priority</label>
                  <select 
                    value={taskForm.priority} 
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Deadline Date</label>
                  <input 
                    type="date" 
                    value={taskForm.deadline}
                    onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 px-5 mt-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
              >
                Create Task Item
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Tasks;
