import React from 'react';
import { useApp } from '../context/AppContext';
import { Bell, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export const Notifications = () => {
  const { notifications, markNotificationRead } = useApp();

  const unread = notifications.filter(n => !n.read);
  const read = notifications.filter(n => n.read);

  const getIcon = (type: string) => {
    switch (type) {
      case 'meeting':
        return '📅';
      case 'assignment':
        return '📝';
      case 'quiz':
        return '🧠';
      case 'achievement':
        return '🏆';
      case 'message':
        return '💬';
      case 'leaderboard':
        return '📊';
      default:
        return '🔔';
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
        <p className="text-gray-600 mt-1">Stay updated on your activities and achievements</p>
      </div>

      {unread.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Unread ({unread.length})</h2>
          <div className="space-y-3">
            {unread.map((notification) => (
              <div
                key={notification.id}
                className="bg-purple-50 border-l-4 border-purple-600 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => markNotificationRead(notification.id)}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{getIcon(notification.type)}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{notification.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {format(new Date(notification.timestamp), 'MMM dd, yyyy · h:mm a')}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(notification.id);
                    }}
                    className="text-purple-600 hover:text-purple-700"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {read.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 text-gray-500">Read</h2>
          <div className="space-y-3">
            {read.map((notification) => (
              <div
                key={notification.id}
                className="bg-gray-50 border-l-4 border-gray-300 rounded-lg p-4 opacity-75"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl opacity-50">{getIcon(notification.type)}</span>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-700">{notification.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {format(new Date(notification.timestamp), 'MMM dd, yyyy · h:mm a')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {notifications.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No notifications yet</p>
        </div>
      )}
    </div>
  );
};
