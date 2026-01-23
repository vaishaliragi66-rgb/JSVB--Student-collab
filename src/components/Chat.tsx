import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

export const Chat = () => {
  const { currentUser, messages, users, workspaces, sendMessage } = useApp();
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('');
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);

  // Subscribe to real-time messages
  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'messages',
      }, () => {
        // Refresh messages when new ones arrive
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !currentUser) return;

    setLoading(true);
    try {
      await sendMessage({
        content: messageText,
        senderId: currentUser.id,
        workspaceId: selectedWorkspace || undefined,
        reactions: [],
        mentions: [],
      });
      setMessageText('');
      toast.success('Message sent!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const filteredMessages = selectedWorkspace
    ? messages.filter(m => m.workspaceId === selectedWorkspace)
    : messages;

  const myWorkspaces = workspaces.filter(w => w.members.includes(currentUser?.id || ''));

  return (
    <div className="p-8 max-w-7xl mx-auto h-[calc(100vh-4rem)]">
      <div className="h-full flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Community Chat</h1>
          <select
            value={selectedWorkspace}
            onChange={(e) => setSelectedWorkspace(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">All Messages</option>
            {myWorkspaces.map(w => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {filteredMessages.map((message) => {
            const sender = users.find(u => u.id === message.senderId);
            const isMe = message.senderId === currentUser?.id;

            return (
              <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md ${isMe ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-900'} rounded-lg p-4`}>
                  {!isMe && <p className="text-xs font-semibold mb-1">{sender?.username}</p>}
                  <p className="text-sm">{message.content}</p>
                  <p className={`text-xs mt-1 ${isMe ? 'text-purple-200' : 'text-gray-500'}`}>
                    {format(new Date(message.timestamp), 'h:mm a')}
                  </p>
                </div>
              </div>
            );
          })}
          {filteredMessages.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No messages yet</p>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 border-t border-gray-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
