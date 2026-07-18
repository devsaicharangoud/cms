import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useToast } from '../components/Toast';
import { Bell, Check, Trash, AlertCircle } from 'lucide-react';

const Notifications = () => {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/notifications');
      setNotifications(data);
    } catch (err) {
      addToast('Failed to retrieve notification logs: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
      addToast('Notification marked as read', 'success');
    } catch (err) {
      addToast('Failed to mark read: ' + err.message, 'error');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/notifications/read-all', { method: 'PUT' });
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      addToast('All notifications marked as read', 'success');
    } catch (err) {
      addToast('Failed to mark all read: ' + err.message, 'error');
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      await apiFetch(`/notifications/${id}`, { method: 'DELETE' });
      setNotifications(notifications.filter(n => n.id !== id));
      addToast('Notification deleted', 'success');
    } catch (err) {
      addToast('Failed to delete notification: ' + err.message, 'error');
    }
  };

  return (
    <div className="animate-fade-in flex flex-col gap-6 px-6 max-w-4xl mx-auto">
      
      {/* Welcome header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">Notifications</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Keep track of system workflows, tasks assignments, and approvals updates.
          </p>
        </div>
        {notifications.some(n => !n.isRead) && (
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 py-2.5 px-4 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-semibold transition-all cursor-pointer border border-purple-100"
          >
            <Check size={16} /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-neutral-500 font-medium">
          Loading alerts console...
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {notifications.length === 0 ? (
            <div className="text-center py-20 bg-white border border-neutral-150 rounded-3xl shadow-sm">
              <Bell size={40} className="mx-auto text-neutral-300 mb-3" />
              <h3 className="font-bold text-neutral-800">All caught up!</h3>
              <p className="text-xs text-neutral-450 mt-1">You have no new inbox updates.</p>
            </div>
          ) : (
            notifications.map(n => (
              <div 
                key={n.id} 
                className={`bg-white border rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4 transition-all hover:shadow-md ${
                  n.isRead ? 'border-neutral-150' : 'border-purple-300 bg-purple-50/10'
                }`}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className={`p-2.5 rounded-xl ${n.isRead ? 'bg-neutral-50 text-neutral-400' : 'bg-purple-50 text-purple-600'}`}>
                    <Bell size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs leading-normal ${n.isRead ? 'text-neutral-500' : 'text-neutral-800 font-bold'}`}>
                      {n.message}
                    </p>
                    <span className="text-[10px] text-neutral-400 mt-1 block">
                      {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {!n.isRead && (
                    <button 
                      onClick={() => handleMarkAsRead(n.id)}
                      className="p-2 text-purple-600 hover:bg-purple-50 rounded-xl transition-all cursor-pointer"
                      title="Mark as Read"
                    >
                      <Check size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteNotification(n.id)}
                    className="p-2 text-neutral-400 hover:text-red-500 rounded-xl transition-all cursor-pointer"
                    title="Delete Notification"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};

export default Notifications;
