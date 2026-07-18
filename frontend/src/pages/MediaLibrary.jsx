import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { 
  Upload, 
  Folder, 
  FileText, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  Eye, 
  Trash, 
  Search, 
  FolderPlus,
  ArrowLeft,
  HardDrive
} from 'lucide-react';

const MediaLibrary = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [mediaItems, setMediaItems] = useState([]);
  const [folders, setFolders] = useState(['General', 'Marketing', 'Assets', 'Documents']);
  const [currentFolder, setCurrentFolder] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null); // For preview Modal
  
  // Folder Creation Form
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderModal, setShowFolderModal] = useState(false);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      let query = '';
      if (currentFolder) query += `?folder=${encodeURIComponent(currentFolder)}`;
      if (searchQuery) query += `${query ? '&' : '?'}search=${encodeURIComponent(searchQuery)}`;
      
      const data = await apiFetch(`/media${query}`);
      setMediaItems(data);
    } catch (err) {
      addToast('Error fetching media assets: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, [currentFolder, searchQuery]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', currentFolder || 'General');

    try {
      addToast('Uploading file...', 'info');
      // Set headers for multipart uploading
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/media/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Upload failed');
      
      addToast('File uploaded successfully', 'success');
      setMediaItems([data, ...mediaItems]);
    } catch (err) {
      addToast('Failed to upload file: ' + err.message, 'error');
    }
  };

  const handleDeleteFile = async (id) => {
    if (!window.confirm('Are you sure you want to delete this media item?')) return;
    try {
      await apiFetch(`/media/${id}`, { method: 'DELETE' });
      setMediaItems(mediaItems.filter(m => m.id !== id));
      addToast('Media asset removed successfully', 'success');
    } catch (err) {
      addToast('Failed to delete media asset: ' + err.message, 'error');
    }
  };

  const handleAddFolder = (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const clean = newFolderName.trim();
    if (folders.includes(clean)) {
      addToast('Folder already exists', 'warning');
      return;
    }
    setFolders([...folders, clean]);
    setNewFolderName('');
    setShowFolderModal(false);
    addToast(`Folder "${clean}" created successfully`, 'success');
  };

  // Helper to format file size
  const formatBytes = (bytes, decimals = 2) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Helper to render correct icon
  const getFileIcon = (mimeType) => {
    if (!mimeType) return <FileText size={28} className="text-blue-500" />;
    if (mimeType.startsWith('image/')) return <ImageIcon size={28} className="text-purple-500" />;
    if (mimeType.startsWith('video/')) return <VideoIcon size={28} className="text-pink-500" />;
    return <FileText size={28} className="text-blue-500" />;
  };

  return (
    <div className="animate-fade-in flex flex-col gap-6 px-6 max-w-7xl mx-auto">
      
      {/* Welcome header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">Media Library</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Store and manage images, videos, PDFs, and general document assets.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowFolderModal(true)}
            className="flex items-center gap-2 py-2.5 px-4 border border-neutral-250 hover:bg-neutral-50 text-neutral-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <FolderPlus size={16} /> New Folder
          </button>
          
          <label className="flex items-center gap-2 py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer">
            <Upload size={16} /> Upload File
            <input 
              type="file" 
              className="hidden" 
              onChange={handleFileUpload}
            />
          </label>
        </div>
      </div>

      {/* Breadcrumbs and Search */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white border border-neutral-150 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2.5">
          {currentFolder && (
            <button 
              onClick={() => setCurrentFolder('')}
              className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 text-neutral-600 transition-all cursor-pointer"
            >
              <ArrowLeft size={14} />
            </button>
          )}
          <span className="text-xs font-bold text-neutral-800 flex items-center gap-2">
            <HardDrive size={16} className="text-purple-600" /> Root {currentFolder ? ` / ${currentFolder}` : ''}
          </span>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search media files..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs w-60 focus:border-purple-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Grid of folders (shown only in Root view) */}
      {!currentFolder && !searchQuery && (
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Folders</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {folders.map((f, i) => (
              <div 
                key={i} 
                onClick={() => setCurrentFolder(f)}
                className="bg-white border border-neutral-150 rounded-2xl p-4 flex items-center gap-3 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer"
              >
                <Folder size={24} className="text-amber-500 fill-amber-500/20" />
                <div className="overflow-hidden">
                  <p className="font-bold text-xs text-neutral-800 truncate">{f}</p>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Asset Folder</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Files list */}
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Files</h3>
          <span className="text-[10px] font-bold text-neutral-450">{mediaItems.length} items</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-neutral-500 font-medium">
            Loading media assets...
          </div>
        ) : (
          <>
            {mediaItems.length === 0 && (
              <div className="text-center py-20 bg-white border border-neutral-150 rounded-3xl shadow-sm">
                <ImageIcon size={40} className="mx-auto text-neutral-300 mb-3" />
                <h3 className="font-bold text-neutral-800">Folder is empty</h3>
                <p className="text-xs text-neutral-450 mt-1">Upload files or select another folder location.</p>
              </div>
            )}

            {mediaItems.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {mediaItems.map(m => (
                  <div key={m.id} className="bg-white border border-neutral-150 rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3">
                    
                    {/* Media representation */}
                    <div className="bg-neutral-50 rounded-xl aspect-video flex items-center justify-center border border-neutral-100 overflow-hidden relative group">
                      {m.mimetype && m.mimetype.startsWith('image/') ? (
                        <img 
                          src={`http://localhost:5000${m.url}`} 
                          alt={m.filename}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getFileIcon(m.mimetype)
                      )}
                      
                      {/* Action overlays */}
                      <div className="absolute inset-0 bg-neutral-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                        <button 
                          onClick={() => setSelectedFile(m)}
                          className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-xl backdrop-blur-sm transition-all cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button 
                          onClick={() => handleDeleteFile(m.id)}
                          className="p-2 bg-red-500/20 hover:bg-red-500/40 text-red-100 rounded-xl backdrop-blur-sm transition-all cursor-pointer"
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Metadata details */}
                    <div>
                      <h4 className="font-bold text-neutral-800 text-xs truncate" title={m.filename}>
                        {m.filename}
                      </h4>
                      <div className="flex justify-between items-center text-[10px] text-neutral-400 mt-1.5">
                        <span>{formatBytes(m.size)}</span>
                        <span>{m.folder}</span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* FILE PREVIEW MODAL */}
      {selectedFile && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-2xl p-6 animate-fade-in flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <h3 className="font-bold text-neutral-900 text-sm truncate max-w-md">{selectedFile.filename}</h3>
              <button 
                onClick={() => setSelectedFile(null)} 
                className="text-neutral-400 hover:text-neutral-700 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="bg-neutral-50 rounded-2xl flex items-center justify-center border border-neutral-150 min-h-[300px] max-h-[450px] overflow-auto">
              {selectedFile.mimetype && selectedFile.mimetype.startsWith('image/') ? (
                <img 
                  src={`http://localhost:5000${selectedFile.url}`} 
                  alt={selectedFile.filename}
                  className="max-w-full max-h-[400px] object-contain rounded-xl"
                />
              ) : selectedFile.mimetype && selectedFile.mimetype.startsWith('video/') ? (
                <video 
                  src={`http://localhost:5000${selectedFile.url}`} 
                  controls 
                  className="max-w-full max-h-[400px] rounded-xl"
                />
              ) : (
                <div className="text-center p-10 flex flex-col gap-3 items-center">
                  {getFileIcon(selectedFile.mimetype)}
                  <p className="font-bold text-neutral-800 text-xs mt-2">{selectedFile.filename}</p>
                  <p className="text-[10px] text-neutral-450">Preview is not supported for this file format.</p>
                  <a 
                    href={`http://localhost:5000${selectedFile.url}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="mt-2 py-2 px-4 bg-purple-600 text-white rounded-lg text-[10px] font-bold shadow-sm"
                  >
                    Open File Path
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-neutral-100 pt-3 flex justify-between items-center text-[10px] text-neutral-400 font-semibold">
              <p>Type: {selectedFile.mimetype}</p>
              <p>Size: {formatBytes(selectedFile.size)}</p>
              <p>Uploader: {selectedFile.Uploader ? selectedFile.Uploader.username : 'Unknown'}</p>
            </div>
          </div>
        </div>
      )}

      {/* CREATE FOLDER MODAL */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-sm p-6 animate-fade-in">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-4">
              <h3 className="font-bold text-neutral-900 text-sm">Create Asset Folder</h3>
              <button 
                onClick={() => setShowFolderModal(false)} 
                className="text-neutral-400 hover:text-neutral-700 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleAddFolder} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase">Folder Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Products, Logos" 
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              <button 
                type="submit" 
                className="w-full py-3 px-5 mt-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
              >
                Create Folder Directory
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MediaLibrary;
