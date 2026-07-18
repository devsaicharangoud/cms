import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { 
  ClientGrowthChart as MonthlyPublishedChart, 
  BookingTrendsChart as ContentProgressChart, 
  RevenueAnalyticsChart as DeveloperPerformanceChart 
} from '../components/AnalyticsChart';
import { 
  Sparkles, 
  Calendar as CalendarIcon, 
  Bell, 
  Building2,
  FolderGit2,
  FileText,
  Users as UsersIcon,
  CheckSquare,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const stats = await apiFetch('/analytics');
      setData(stats);
    } catch (err) {
      setError('Failed to retrieve console summaries: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[75vh] text-neutral-500 font-medium">
        Loading CMS metrics console...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 m-6">
        {error}
      </div>
    );
  }

  const { managerStats, developerStats, developerTasks = [], recentActivity = [], chartData } = data;
  const isManagerOrAdmin = ['Manager', 'Admin'].includes(user.role);

  return (
    <div className="animate-fade-in flex flex-col gap-8 px-6 max-w-7xl mx-auto">
      
      {/* Welcome header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">
            {user.role} Console Overview
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Monitoring content workspace projects, tasks progress, and team deliverables.
          </p>
        </div>
      </div>

      {isManagerOrAdmin ? (
        /* MANAGER & ADMIN DASHBOARD */
        <>
          {/* Stats Cards Grid - 6 metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            
            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Total Projects</span>
                <FolderGit2 size={16} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.totalProjects}</h3>
              <p className="text-[9px] text-neutral-400">Campaign workspaces</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Active Content</span>
                <FileText size={16} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.activeContent}</h3>
              <p className="text-[9px] text-neutral-400">Drafts in progress</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Pending Reviews</span>
                <Clock size={16} className="text-amber-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.pendingReviews}</h3>
              <p className="text-[9px] text-neutral-400">Awaiting approval</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Completed Content</span>
                <Sparkles size={16} className="text-emerald-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.completedContent}</h3>
              <p className="text-[9px] text-neutral-400">Approved & published</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Total Developers</span>
                <UsersIcon size={16} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.totalDevelopers}</h3>
              <p className="text-[9px] text-neutral-400">Content creators</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Upcoming Deadlines</span>
                <AlertCircle size={16} className="text-red-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{managerStats.upcomingDeadlines}</h3>
              <p className="text-[9px] text-neutral-400">Due next 30 days</p>
            </div>

          </div>

          {/* Analytics Charts Grid - 4 charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-50 pb-3 mb-4">
                Content Progress Distribution
              </h4>
              <ContentProgressChart data={chartData.contentProgress} />
            </div>

            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-50 pb-3 mb-4">
                Developer Performance (Approved Items)
              </h4>
              <DeveloperPerformanceChart data={chartData.developerPerformance} />
            </div>

            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-50 pb-3 mb-4">
                Monthly Published Content
              </h4>
              <MonthlyPublishedChart data={chartData.monthlyPublished} />
            </div>

            {/* Mock Task Completion chart using DeveloperPerformanceChart formatted differently */}
            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-50 pb-3 mb-4">
                Task Completion by Priority Level
              </h4>
              <DeveloperPerformanceChart data={chartData.taskCompletion} />
            </div>

          </div>

          {/* Bottom split: Activity Feed & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Activity */}
            <div className="lg:col-span-2 bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h4 className="text-sm font-bold text-neutral-800 border-b border-neutral-50 pb-3">
                Recent Workspace Activity
              </h4>
              <div className="flex flex-col gap-3 overflow-y-auto max-h-[320px]">
                {recentActivity.length === 0 ? (
                  <p className="text-xs text-neutral-450 italic py-6 text-center">No logs generated.</p>
                ) : (
                  recentActivity.map(a => (
                    <div key={a.id} className="p-3.5 rounded-xl border border-neutral-100 bg-neutral-50/40 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-neutral-800">{a.action}</p>
                        <span className="text-[10px] text-neutral-450">
                          By: {a.User ? a.User.username : 'System'} ({a.User ? a.User.role : 'System'})
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400">{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h4 className="text-sm font-bold text-neutral-800 border-b border-neutral-50 pb-3">
                Quick Actions
              </h4>
              <div className="flex flex-col gap-3.5 my-auto">
                <Link to="/content" className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold text-center block transition-all">
                  Create Content
                </Link>
                <Link to="/content" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  Assign Task
                </Link>
                <Link to="/users" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  Add Developer
                </Link>
                <Link to="/reports" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  View Reports
                </Link>
              </div>
            </div>

          </div>
        </>
      ) : (
        /* DEVELOPER DASHBOARD */
        <>
          {/* Stats Cards Grid - 5 metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Assigned Tasks</span>
                <CheckSquare size={16} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{developerStats.assignedTasks}</h3>
              <p className="text-[9px] text-neutral-400">Workspace tickets</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Tasks In Progress</span>
                <Clock size={16} className="text-purple-600" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{developerStats.tasksInProgress}</h3>
              <p className="text-[9px] text-neutral-400">Current drafts</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Pending Review</span>
                <Clock size={16} className="text-amber-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{developerStats.pendingReview}</h3>
              <p className="text-[9px] text-neutral-400">Submitted tickets</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Approved Content</span>
                <Sparkles size={16} className="text-emerald-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{developerStats.approvedContent}</h3>
              <p className="text-[9px] text-neutral-400">Live campaign items</p>
            </div>

            <div className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm flex flex-col gap-2">
              <div className="flex justify-between items-center text-neutral-400">
                <span className="text-[10px] font-bold uppercase tracking-wider">Upcoming Deadlines</span>
                <AlertCircle size={16} className="text-red-500" />
              </div>
              <h3 className="text-2xl font-black text-neutral-900">{developerStats.upcomingDeadlines}</h3>
              <p className="text-[9px] text-neutral-400">Items due shortly</p>
            </div>

          </div>

          {/* Table: My Work & Side Action block */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* My Work table */}
            <div className="lg:col-span-3 bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h4 className="text-sm font-bold text-neutral-800 border-b border-neutral-50 pb-3">
                My Work Workspace
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50/50 border-b border-neutral-100 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                      <th className="p-3">Content Title</th>
                      <th className="p-3">Project Name</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Priority</th>
                      <th className="p-3">Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {developerTasks.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-neutral-450 italic">No assigned work tasks.</td>
                      </tr>
                    ) : (
                      developerTasks.map(t => (
                        <tr key={t.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-all text-neutral-600">
                          <td className="p-3 font-semibold text-neutral-800">{t.title}</td>
                          <td className="p-3">{t.Project ? t.Project.name : 'General'}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${t.status === 'Review' ? 'bg-amber-50 text-amber-500' : ['Approved', 'Published'].includes(t.status) ? 'bg-emerald-50 text-emerald-600' : 'bg-purple-50 text-purple-600'}`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="p-3 font-medium">
                            <span className={t.priority === 'High' ? 'text-red-500' : t.priority === 'Medium' ? 'text-amber-500' : 'text-emerald-500'}>
                              {t.priority}
                            </span>
                          </td>
                          <td className="p-3">{t.deadline || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Developer Action list */}
            <div className="bg-white border border-neutral-150 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <h4 className="text-sm font-bold text-neutral-800 border-b border-neutral-50 pb-3">
                Developer Actions
              </h4>
              <div className="flex flex-col gap-3.5 my-auto">
                <Link to="/content" className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold text-center block transition-all">
                  Create Content
                </Link>
                <Link to="/content" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  Continue Work
                </Link>
                <Link to="/content" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  Submit Review
                </Link>
                <Link to="/content" className="w-full py-3 px-4 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold text-center block transition-all">
                  View Feedback
                </Link>
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
};

export default Dashboard;
