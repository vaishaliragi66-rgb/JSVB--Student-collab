import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Pencil, Eraser, Download, Trash2, Users, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';

export const Whiteboard = () => {
  const { currentUser, users, addPoints } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [selectedViewers, setSelectedViewers] = useState<string[]>([]);
  const [activeViewers, setActiveViewers] = useState<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = tool === 'eraser' ? 'white' : color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // Simulate real-time sync notification
    if (selectedViewers.length > 0 && Math.random() > 0.95) {
      toast.success('Drawing synced with viewers!', {
        duration: 2000,
      });
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.closePath();
      }
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    toast.success('Canvas cleared');
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'whiteboard.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('Whiteboard downloaded!');
    }
  };

  const toggleViewer = (userId: string) => {
    setSelectedViewers(prev => {
      const newViewers = prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId];
      
      // Simulate viewer notification
      if (!prev.includes(userId)) {
        toast.success(`${users.find(u => u.id === userId)?.username} can now view your board!`);
        
        // Simulate viewer joining
        setTimeout(() => {
          setActiveViewers(prevActive => {
            if (!prevActive.includes(userId)) {
              const user = users.find(u => u.id === userId);
              toast.info(`${user?.username} is watching your explanation`);
              return [...prevActive, userId];
            }
            return prevActive;
          });
        }, 1500);

        // Award points for helping peers
        setTimeout(() => {
          addPoints(5, 'Helping peers on whiteboard');
        }, 2000);
      }
      
      return newViewers;
    });
  };

  const colors = [
    '#000000', '#FF0000', '#0000FF', '#00FF00', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Collaborative Whiteboard</h1>
        <p className="text-gray-600 mt-1">Explain concepts to selected peers and earn bonus points</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Whiteboard Canvas */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border-2 border-gray-200 p-4">
            {/* Tools */}
            <div className="mb-4 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTool('pen')}
                  className={`p-2 rounded-lg transition-colors ${
                    tool === 'pen' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  title="Pen"
                >
                  <Pencil className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setTool('eraser')}
                  className={`p-2 rounded-lg transition-colors ${
                    tool === 'eraser' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  title="Eraser"
                >
                  <Eraser className="w-5 h-5" />
                </button>

                <div className="h-6 w-px bg-gray-300 mx-2" />

                {/* Color Picker */}
                <div className="flex items-center gap-1">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setColor(c);
                        setTool('pen');
                      }}
                      className={`w-8 h-8 rounded-lg border-2 ${
                        color === c ? 'border-purple-600 scale-110' : 'border-gray-300'
                      } transition-transform`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>

                <div className="h-6 w-px bg-gray-300 mx-2" />

                {/* Brush Size */}
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Size:</label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-24"
                  />
                  <span className="text-sm text-gray-600 w-8">{brushSize}px</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={clearCanvas}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
                <button
                  onClick={downloadCanvas}
                  className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            </div>

            {/* Canvas */}
            <canvas
              ref={canvasRef}
              width={1000}
              height={600}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="w-full border-2 border-gray-300 rounded-lg cursor-crosshair bg-white"
              style={{ touchAction: 'none' }}
            />
          </div>
        </div>

        {/* Viewer Control */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-4">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" />
              Select Viewers
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Choose which peers can see your explanations
            </p>

            <div className="space-y-2 mb-6">
              {users.filter(u => u.id !== currentUser?.id).map((user) => {
                const isSelected = selectedViewers.includes(user.id);
                const isActive = activeViewers.includes(user.id);
                
                return (
                  <label
                    key={user.id}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'bg-purple-50 border-2 border-purple-200' : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleViewer(user.id)}
                      className="w-4 h-4 text-purple-600"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{user.username}</p>
                      {isActive && (
                        <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                          <CheckCircle className="w-3 h-3" />
                          Watching now
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Active Viewers Count */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Currently Watching</p>
              <p className="text-2xl font-bold text-purple-600">{activeViewers.length}</p>
              <p className="text-xs text-gray-500 mt-2">
                +5 pts for each peer helped
              </p>
            </div>

            {selectedViewers.length > 0 && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-700">
                  ✓ Your board is syncing with {selectedViewers.length} peer{selectedViewers.length > 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
