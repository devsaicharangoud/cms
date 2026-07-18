import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { apiFetch } from '../services/api';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Paperclip, 
  Download, 
  MessageSquare, 
  Send, 
  X, 
  Kanban, 
  ListTodo, 
  Bold, 
  Italic, 
  Heading1, 
  Heading2, 
  List, 
  Link2, 
  Undo2, 
  History, 
  AlertTriangle,
  Code,
  Table as TableIcon,
  Image as ImageIcon,
  FileText
} from 'lucide-react';

const Content = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [contentList, setContentList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // View modes: 'list' or 'board' (Kanban)
  const [viewMode, setViewMode] = useState('board');

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Detail Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [viewingVersionText, setViewingVersionText] = useState(null);
  const [activeVersionNumber, setActiveVersionNumber] = useState(null);

  // Edit/Create Form Modal State
  const [showFormModal, setShowFormModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form fields
  const [formId, setFormId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formTags, setFormTags] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formType, setFormType] = useState('Article');
  const [formStatus, setFormStatus] = useState('Draft');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formDeadline, setFormDeadline] = useState('');
  const [formAuthorId, setFormAuthorId] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formSeoTitle, setFormSeoTitle] = useState('');
  const [formSeoDescription, setFormSeoDescription] = useState('');
  const [formSeoKeywords, setFormSeoKeywords] = useState('');
  
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [lastSaved, setLastSaved] = useState('');

  const isManagerOrAdmin = ['Manager', 'Admin'].includes(user.role);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/content');
      setContentList(data);
      const projs = await apiFetch('/projects');
      setProjects(projs);
      if (isManagerOrAdmin) {
        const usersList = await apiFetch('/users');
        setUsers(usersList);
      }
    } catch (err) {
      setError('Failed to fetch content: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchCommentsAndDetails = async (contentId) => {
    try {
      setIsCommentsLoading(true);
      const commentsData = await apiFetch(`/comments/content/${contentId}`);
      setComments(commentsData);
      
      const refreshed = await apiFetch(`/content/${contentId}`);
      setSelectedItem(refreshed);
      setViewingVersionText(null);
      setActiveVersionNumber(null);
    } catch (err) {
      console.error('Failed to load item thread details:', err);
    } finally {
      setIsCommentsLoading(false);
    }
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    fetchCommentsAndDetails(item.id);
  };

  const closeDetailModal = () => {
    setSelectedItem(null);
    setComments([]);
    setNewComment('');
    setViewingVersionText(null);
    setActiveVersionNumber(null);
  };

  // Draft Auto-Save System
  useEffect(() => {
    if (!showFormModal) return;
    const interval = setInterval(() => {
      if (formTitle || formBody) {
        const draftKey = formId ? `draft_${formId}` : 'draft_new';
        localStorage.setItem(draftKey, JSON.stringify({
          title: formTitle,
          body: formBody,
          slug: formSlug,
          category: formCategory,
          tags: formTags,
          description: formDescription,
          type: formType,
          status: formStatus,
          priority: formPriority,
          projectId: formProjectId,
          authorId: formAuthorId,
          deadline: formDeadline,
          seoTitle: formSeoTitle,
          seoDescription: formSeoDescription,
          seoKeywords: formSeoKeywords
        }));
        setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [showFormModal, formTitle, formBody, formId, formSlug, formCategory, formTags, formDescription, formType, formStatus, formPriority, formProjectId, formAuthorId, formDeadline, formSeoTitle, formSeoDescription, formSeoKeywords]);

  const handleRestoreDraft = () => {
    const draftKey = formId ? `draft_${formId}` : 'draft_new';
    const draft = localStorage.getItem(draftKey);
    if (draft) {
      const parsed = JSON.parse(draft);
      setFormTitle(parsed.title || '');
      setFormBody(parsed.body || '');
      setFormSlug(parsed.slug || '');
      setFormCategory(parsed.category || 'General');
      setFormTags(parsed.tags || '');
      setFormDescription(parsed.description || '');
      setFormType(parsed.type || 'Article');
      setFormStatus(parsed.status || 'Draft');
      setFormPriority(parsed.priority || 'Medium');
      setFormProjectId(parsed.projectId || '');
      setFormAuthorId(parsed.authorId || '');
      setFormDeadline(parsed.deadline || '');
      setFormSeoTitle(parsed.seoTitle || '');
      setFormSeoDescription(parsed.seoDescription || '');
      setFormSeoKeywords(parsed.seoKeywords || '');
      addToast('Draft restored successfully!', 'info');
    }
  };

  const checkHasDraft = () => {
    const draftKey = formId ? `draft_${formId}` : 'draft_new';
    return !!localStorage.getItem(draftKey);
  };

  // Comments Actions
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const comment = await apiFetch(`/comments/content/${selectedItem.id}`, {
        method: 'POST',
        body: JSON.stringify({ text: newComment }),
      });
      setComments(prev => [...prev, comment]);
      setNewComment('');
      addToast('Comment posted.', 'success');
    } catch (err) {
      addToast('Failed to post comment: ' + err.message, 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete comment?')) return;
    try {
      await apiFetch(`/comments/${commentId}`, { method: 'DELETE' });
      setComments(prev => prev.filter(c => c.id !== commentId));
      addToast('Comment deleted.', 'info');
    } catch (err) {
      addToast('Failed to delete comment: ' + err.message, 'error');
    }
  };

  // WYSIWYG Markdown Formatting helper
  const insertFormatting = (syntaxBefore, syntaxAfter = '') => {
    const textarea = document.getElementById('content-body-textarea');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    const replacement = syntaxBefore + selectedText + syntaxAfter;
    setFormBody(text.substring(0, start) + replacement + text.substring(end));
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + syntaxBefore.length,
        start + syntaxBefore.length + selectedText.length
      );
    }, 0);
  };

  // Auto-generate slug from title
  const handleTitleChange = (val) => {
    setFormTitle(val);
    if (!isEditMode) {
      setFormSlug(val.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
    }
  };

  // Form Modal Actions
  const openCreateModal = () => {
    setIsEditMode(false);
    setFormId(null);
    setFormTitle('');
    setFormSlug('');
    setFormCategory('General');
    setFormTags('');
    setFormDescription('');
    setFormBody('');
    setFormType('Article');
    setFormStatus('Draft');
    setFormPriority('Medium');
    setFormDeadline('');
    setFormAuthorId('');
    setFormProjectId('');
    setFormSeoTitle('');
    setFormSeoDescription('');
    setFormSeoKeywords('');
    setAttachmentFile(null);
    setLastSaved('');
    setShowFormModal(true);
  };

  const openEditModal = (item, event) => {
    if (event) event.stopPropagation();
    setIsEditMode(true);
    setFormId(item.id);
    setFormTitle(item.title);
    setFormSlug(item.slug || '');
    setFormCategory(item.category || 'General');
    
    // Convert tags array to comma-separated list
    const tagsString = item.Tags ? item.Tags.map(t => t.name).join(', ') : '';
    setFormTags(tagsString);
    
    setFormDescription(item.description || '');
    setFormBody(item.body || '');
    setFormType(item.type);
    setFormStatus(item.status);
    setFormPriority(item.priority || 'Medium');
    setFormDeadline(item.deadline || '');
    setFormAuthorId(item.authorId || '');
    setFormProjectId(item.projectId || '');
    setFormSeoTitle(item.seoTitle || '');
    setFormSeoDescription(item.seoDescription || '');
    setFormSeoKeywords(item.seoKeywords || '');
    setAttachmentFile(null);
    setLastSaved('');
    setShowFormModal(true);
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('title', formTitle);
      formData.append('slug', formSlug);
      formData.append('category', formCategory);
      formData.append('tags', formTags);
      formData.append('description', formDescription);
      formData.append('body', formBody);
      formData.append('type', formType);
      formData.append('status', formStatus);
      formData.append('priority', formPriority);
      formData.append('deadline', formDeadline || '');
      formData.append('authorId', formAuthorId || '');
      formData.append('projectId', formProjectId || '');
      formData.append('seoTitle', formSeoTitle);
      formData.append('seoDescription', formSeoDescription);
      formData.append('seoKeywords', formSeoKeywords);
      
      if (attachmentFile) {
        formData.append('file', attachmentFile);
      }

      let endpoint = '/content';
      let method = 'POST';
      if (isEditMode) {
        endpoint = `/content/${formId}`;
        method = 'PUT';
      }

      // Add headers for multipart form upload
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData,
      });
      const saved = await response.json();

      if (!response.ok) throw new Error(saved.message || 'API request failed');

      addToast(`Task "${formTitle}" saved successfully!`, 'success');
      
      const draftKey = formId ? `draft_${formId}` : 'draft_new';
      localStorage.removeItem(draftKey);
      
      setShowFormModal(false);
      fetchContent();
      if (selectedItem && selectedItem.id === formId) {
        fetchCommentsAndDetails(formId);
      }
    } catch (err) {
      addToast('Error saving content task: ' + err.message, 'error');
    }
  };

  const handleUpdateStatusAndWorkflow = async (item, newStatus, event) => {
    if (event) event.stopPropagation();
    try {
      await apiFetch(`/content/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      addToast(`Task workflow status updated: ${newStatus}`, 'success');
      fetchContent();
      if (selectedItem && selectedItem.id === item.id) {
        setSelectedItem(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      addToast('Failed to change status: ' + err.message, 'error');
    }
  };

  const handleDeleteContent = async (id, title, event) => {
    if (event) event.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete task "${title}"?`)) return;
    try {
      await apiFetch(`/content/${id}`, { method: 'DELETE' });
      addToast('Task deleted successfully.', 'info');
      fetchContent();
      if (selectedItem && selectedItem.id === id) {
        setSelectedItem(null);
      }
    } catch (err) {
      addToast('Failed to delete content: ' + err.message, 'error');
    }
  };

  const filteredContent = contentList.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || 
      (item.body && item.body.toLowerCase().includes(search.toLowerCase())) ||
      (item.slug && item.slug.toLowerCase().includes(search.toLowerCase()));
    const matchesType = typeFilter === '' || item.type === typeFilter;
    const matchesStatus = statusFilter === '' || item.status === statusFilter;
    const matchesCategory = categoryFilter === '' || item.category === categoryFilter;
    const matchesPriority = priorityFilter === '' || item.priority === priorityFilter;
    return matchesSearch && matchesType && matchesStatus && matchesCategory && matchesPriority;
  });

  // Kanban Columns Mapping (representing content production workflow)
  const kanbanColumns = [
    { id: 'Draft', title: 'Drafts', statuses: ['Draft'] },
    { id: 'Assigned', title: 'Assigned', statuses: ['Assigned'] },
    { id: 'In Progress', title: 'In Progress', statuses: ['In Progress'] },
    { id: 'Submitted', title: 'Submitted', statuses: ['Submitted', 'Review', 'Under Review'] },
    { id: 'Approved', title: 'Approved', statuses: ['Approved'] },
    { id: 'Published', title: 'Published', statuses: ['Published'] },
    { id: 'Archived', title: 'Archived', statuses: ['Archived'] },
  ];

  return (
    <div className="animate-fade-in flex flex-col gap-6 px-6 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 border-b border-neutral-100 pb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900">Content Management</h2>
          <p className="text-sm text-neutral-500 mt-1">
            Build website content articles, optimize SEO meta, attach files, and moderate workflows.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-neutral-50 border border-neutral-200 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('board')} 
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${viewMode === 'board' ? 'bg-white text-purple-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
            >
              <Kanban size={15} /> Board
            </button>
            <button 
              onClick={() => setViewMode('list')} 
              className={`p-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white text-purple-600 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
            >
              <ListTodo size={15} /> List
            </button>
          </div>
          {isManagerOrAdmin && (
            <button 
              onClick={openCreateModal} 
              className="flex items-center gap-2 py-2.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
            >
              <Plus size={16} /> Create Content
            </button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white border border-neutral-150 p-4 rounded-2xl shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search content, slug, or draft text..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-10 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
          >
            <option value="">All Categories</option>
            <option value="Marketing">Marketing</option>
            <option value="Tech">Tech</option>
            <option value="Tech Documentation">Tech Documentation</option>
            <option value="General">General</option>
          </select>

          <select 
            value={priorityFilter} 
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
            className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
          >
            <option value="">All Types</option>
            <option value="Article">Article</option>
            <option value="Post">Blog Post</option>
            <option value="Document">Document</option>
          </select>

          {viewMode === 'list' && (
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white"
            >
              <option value="">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Submitted">Submitted</option>
              <option value="Review">Review</option>
              <option value="Approved">Approved</option>
              <option value="Published">Published</option>
              <option value="Archived">Archived</option>
            </select>
          )}
        </div>
      </div>

      {/* Main Grid View */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-neutral-500 font-medium">
          Loading content deliverables...
        </div>
      ) : filteredContent.length === 0 ? (
        <div className="text-center py-20 bg-white border border-neutral-150 rounded-3xl shadow-sm">
          <FileText size={40} className="mx-auto text-neutral-300 mb-3" />
          <h3 className="font-bold text-neutral-800">No content items found</h3>
          <p className="text-xs text-neutral-450 mt-1">Refine filters or write a new content post.</p>
        </div>
      ) : viewMode === 'list' ? (
        /* LIST VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContent.map(item => {
            const isAssigned = item.authorId === user.id;
            return (
              <div 
                key={item.id} 
                onClick={() => handleSelectItem(item)} 
                className="bg-white border border-neutral-150 rounded-2xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer flex flex-col gap-3"
                style={{ borderLeft: isAssigned ? '4px solid var(--primary)' : `4px solid ${item.priority === 'High' ? 'var(--danger)' : item.priority === 'Medium' ? 'var(--warning)' : 'var(--success)'}` }}
              >
                <div className="flex justify-between items-center text-[10px] font-bold text-neutral-400 uppercase">
                  <span>{item.type} | {item.category}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                    item.status === 'Published' ? 'bg-green-50 text-green-600' :
                    item.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' :
                    item.status === 'Submitted' || item.status === 'Review' ? 'bg-amber-50 text-amber-500' : 'bg-purple-50 text-purple-600'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="font-bold text-neutral-800 text-sm leading-snug">{item.title}</h3>
                  {item.slug && <span className="text-[10px] text-neutral-400 font-mono">/{item.slug}</span>}
                </div>

                <p className="text-xs text-neutral-500 leading-normal line-clamp-3 min-h-[48px]">
                  {item.description || (item.body && item.body.substring(0, 120)) || 'No guideline text provided.'}
                </p>

                <div className="flex justify-between items-center text-[10px] text-neutral-400 border-t border-neutral-100 pt-3 mt-auto">
                  <span className="font-medium">
                    Assignee: <strong className="text-neutral-600">{item.Author ? item.Author.username : 'Unassigned'}</strong>
                  </span>
                  {isManagerOrAdmin && (
                    <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                      <button onClick={e => openEditModal(item, e)} className="text-purple-600 hover:text-purple-700 p-1 cursor-pointer"><Edit size={14} /></button>
                      <button onClick={e => handleDeleteContent(item.id, item.title, e)} className="text-red-500 hover:text-red-600 p-1 cursor-pointer"><Trash2 size={14} /></button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div className="flex gap-4 overflow-x-auto pb-4 items-start select-none">
          {kanbanColumns.map(col => {
            const colTasks = filteredContent.filter(item => col.statuses.includes(item.status));
            return (
              <div key={col.id} className="rounded-2xl border border-neutral-150 p-4 bg-neutral-50/40 flex flex-col gap-3 min-w-[280px] max-w-[280px] min-h-[500px]">
                <div className="flex justify-between items-center border-b border-neutral-150 pb-2">
                  <span className="font-bold text-neutral-800 text-xs">{col.title}</span>
                  <span className="bg-neutral-100 text-neutral-600 rounded-full px-2 py-0.5 text-[10px] font-bold">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3 overflow-y-auto max-h-[600px] pr-1">
                  {colTasks.length === 0 ? (
                    <p className="text-center text-neutral-400 text-[10px] italic py-6">No items in column</p>
                  ) : (
                    colTasks.map(item => (
                      <div 
                        key={item.id} 
                        onClick={() => handleSelectItem(item)}
                        className={`bg-white border border-neutral-150 rounded-xl p-3.5 shadow-sm flex flex-col gap-2 hover:shadow-md hover:scale-[1.01] transition-all cursor-pointer border-l-4 ${
                          item.priority === 'High' ? 'border-l-red-500' :
                          item.priority === 'Medium' ? 'border-l-amber-500' : 'border-l-green-500'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[9px] text-neutral-400 font-bold uppercase">
                          <span>{item.category}</span>
                          <span>{item.type}</span>
                        </div>
                        
                        <h4 className="font-bold text-neutral-800 text-xs leading-snug line-clamp-2">{item.title}</h4>
                        
                        <div className="flex justify-between items-center text-[9px] text-neutral-400 border-t border-neutral-100 pt-2.5 mt-1.5">
                          <span>By: <strong>{item.Author ? item.Author.username : 'None'}</strong></span>
                          {isManagerOrAdmin && item.status === 'Review' && (
                            <button 
                              onClick={e => handleUpdateStatusAndWorkflow(item, 'Approved', e)}
                              className="px-2 py-0.5 bg-emerald-500 text-white text-[8px] font-bold rounded cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL (Discussions & Thread reviews) */}
      {selectedItem && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-3xl h-[92vh] flex flex-col position-relative overflow-hidden animate-fade-in">
            
            {/* Header */}
            <div className="p-5 border-b border-neutral-100 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
                  {selectedItem.type} | {selectedItem.category}
                </span>
                <h3 className="font-black text-neutral-900 text-sm mt-1 flex items-center gap-2">
                  {selectedItem.title}
                  <span className="text-xs text-neutral-400 font-normal">(v{selectedItem.version})</span>
                </h3>
              </div>
              <button onClick={closeDetailModal} className="text-neutral-400 hover:text-neutral-700 cursor-pointer">
                <X size={20} />
              </button>
            </div>

            {/* Scroll Area */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              
              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-neutral-50/50 p-4 border border-neutral-100 rounded-2xl">
                <div>
                  <p className="text-[9px] font-bold text-neutral-400 uppercase">Status</p>
                  <span className={`badge ${
                    selectedItem.status === 'Published' ? 'badge-completed' :
                    selectedItem.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' :
                    selectedItem.status === 'Submitted' || selectedItem.status === 'Review' ? 'badge-progress' : 'badge-pending'
                  } text-[10px] font-bold inline-block mt-1`}>
                    {selectedItem.status}
                  </span>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-neutral-400 uppercase">Priority</p>
                  <p className={`text-xs font-bold mt-1 ${
                    selectedItem.priority === 'High' ? 'text-red-500' : selectedItem.priority === 'Medium' ? 'text-amber-500' : 'text-green-500'
                  }`}>{selectedItem.priority || 'Medium'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-neutral-400 uppercase">Deadline</p>
                  <p className="text-xs font-bold mt-1 text-neutral-700">{selectedItem.deadline || 'No deadline'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-bold text-neutral-400 uppercase">Assignee</p>
                  <p className="text-xs font-bold mt-1 text-neutral-700">{selectedItem.Author ? selectedItem.Author.username : 'Unassigned'}</p>
                </div>
              </div>

              {/* Description summary */}
              {selectedItem.description && (
                <div className="flex flex-col gap-1.5">
                  <h4 className="text-[10px] font-bold text-neutral-400 uppercase">Brief Description</h4>
                  <p className="text-xs text-neutral-600 leading-normal italic">{selectedItem.description}</p>
                </div>
              )}

              {/* Rich Body Content */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold text-neutral-400 uppercase">
                    {viewingVersionText ? `Viewing Draft Revision v${activeVersionNumber}` : 'Current Task Content'}
                  </h4>
                  {viewingVersionText && (
                    <button 
                      onClick={() => { setViewingVersionText(null); setActiveVersionNumber(null); }} 
                      className="text-[10px] text-purple-600 hover:text-purple-700 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Undo2 size={12} /> Return to Current
                    </button>
                  )}
                </div>
                <div className="p-4 border border-neutral-200 rounded-2xl bg-neutral-50/30 text-xs text-neutral-700 leading-relaxed min-h-[140px] white-space-pre-wrap font-sans">
                  {viewingVersionText || selectedItem.body || 'No task text body provided.'}
                </div>
              </div>

              {/* Featured Image display */}
              {selectedItem.featuredImage && (
                <div className="flex flex-col gap-1.5">
                  <h4 className="text-[10px] font-bold text-neutral-400 uppercase">Featured Image</h4>
                  <div className="border border-neutral-150 rounded-2xl overflow-hidden max-w-sm aspect-video bg-neutral-50">
                    <img 
                      src={`http://localhost:5000${selectedItem.featuredImage}`} 
                      alt="Featured content" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* SEO Tags Details */}
              {(selectedItem.seoTitle || selectedItem.seoDescription || selectedItem.seoKeywords) && (
                <div className="flex flex-col gap-3 p-4 bg-purple-50/10 border border-purple-100 rounded-2xl">
                  <h4 className="text-[10px] font-black text-purple-700 uppercase">Search Engine Optimization (SEO) Metadata</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <p className="font-bold text-neutral-450">Meta Title</p>
                      <p className="text-neutral-700 mt-0.5">{selectedItem.seoTitle || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="font-bold text-neutral-450">Keywords</p>
                      <p className="text-neutral-700 mt-0.5">{selectedItem.seoKeywords || 'N/A'}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="font-bold text-neutral-450">Meta Description</p>
                      <p className="text-neutral-700 mt-0.5 leading-normal">{selectedItem.seoDescription || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* User work status actions */}
              {selectedItem.authorId === user.id && !viewingVersionText && (
                <div className="flex gap-2.5 flex-wrap">
                  <button 
                    onClick={() => openEditModal(selectedItem)} 
                    className="py-2 px-4 border border-neutral-250 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Edit Draft Content
                  </button>
                  {selectedItem.status === 'Draft' && (
                    <button 
                      onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Assigned')} 
                      className="py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Assign Task
                    </button>
                  )}
                  {['Assigned', 'Draft'].includes(selectedItem.status) && (
                    <button 
                      onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'In Progress')} 
                      className="py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Start Progress
                    </button>
                  )}
                  {selectedItem.status === 'In Progress' && (
                    <button 
                      onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Review')} 
                      className="py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Submit for Review
                    </button>
                  )}
                </div>
              )}

              {/* Manager workflow moderation actions */}
              {isManagerOrAdmin && !viewingVersionText && (
                <div className="flex flex-col gap-3 p-4 bg-neutral-50/50 border border-neutral-200 rounded-2xl">
                  <p className="text-xs font-bold text-neutral-700">🛡️ Manager Review Actions</p>
                  <div className="flex gap-2.5 flex-wrap">
                    {['Submitted', 'Review', 'Under Review'].includes(selectedItem.status) && (
                      <>
                        <button 
                          onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Approved')} 
                          className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          Approve Content
                        </button>
                        <button 
                          onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Draft')} 
                          className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                        >
                          Reject to Draft
                        </button>
                      </>
                    )}
                    {selectedItem.status === 'Approved' && (
                      <button 
                        onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Published')} 
                        className="py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Publish Live
                      </button>
                    )}
                    {['Published', 'Approved', 'New', 'Assigned', 'In Progress'].includes(selectedItem.status) && (
                      <button 
                        onClick={() => handleUpdateStatusAndWorkflow(selectedItem, 'Archived')} 
                        className="py-2 px-4 border border-neutral-250 hover:bg-neutral-50 text-neutral-750 text-xs font-semibold rounded-xl cursor-pointer"
                      >
                        Archive Task
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* File Attachment Downloader widget */}
              {selectedItem.filePath && (
                <div className="flex flex-col gap-1.5">
                  <h4 className="text-[10px] font-bold text-neutral-400 uppercase">Attachments</h4>
                  <div className="border border-neutral-150 p-4 flex items-center justify-between rounded-2xl">
                    <div className="flex items-center gap-3">
                      <Paperclip size={18} className="text-purple-600" />
                      <div>
                        <p className="text-xs font-bold text-neutral-800">Resource File Attached</p>
                        <p className="text-[10px] text-neutral-450">
                          Size: {selectedItem.fileSize ? (selectedItem.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'unknown'}
                        </p>
                      </div>
                    </div>
                    <a 
                      href={`http://localhost:5000${selectedItem.filePath}`} 
                      download 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="py-2 px-4 border border-neutral-250 hover:bg-neutral-50 text-neutral-750 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download size={14} /> Download
                    </a>
                  </div>
                </div>
              )}

              {/* Revision History Logs list */}
              {selectedItem.Versions && selectedItem.Versions.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h4 className="text-[10px] font-bold text-neutral-400 uppercase flex items-center gap-1">
                    <History size={14} /> Revisions Logs ({selectedItem.Versions.length})
                  </h4>
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {selectedItem.Versions.map(v => (
                      <button 
                        key={v.id} 
                        onClick={() => { setViewingVersionText(v.bodyText); setActiveVersionNumber(v.versionNumber); }} 
                        className={`py-1.5 px-3 rounded-lg text-[10px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                          activeVersionNumber === v.versionNumber ? 'bg-purple-600 text-white shadow-sm' : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                        }`}
                      >
                        Version v{v.versionNumber} ({v.Editor ? v.Editor.username : 'Author'})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Thread */}
              <div className="border-t border-neutral-100 pt-5 flex flex-col gap-4">
                <h4 className="text-[10px] font-bold text-neutral-450 uppercase flex items-center gap-1.5">
                  <MessageSquare size={14} /> Discussion Thread ({comments.length})
                </h4>
                
                <div className="flex flex-col gap-3 max-h-[240px] overflow-y-auto pr-1">
                  {isCommentsLoading ? (
                    <p className="text-xs text-neutral-500">Loading thread comments...</p>
                  ) : comments.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic">No comments posted yet. Start collaboration conversation.</p>
                  ) : (
                    comments.map(c => (
                      <div key={c.id} className="p-3.5 rounded-xl border border-neutral-150 bg-neutral-50/30 text-xs flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-[10px] text-neutral-450 font-bold">
                          <span>{c.User ? c.User.username : 'Unknown'} ({c.User ? c.User.role : 'Member'})</span>
                          <div className="flex items-center gap-2">
                            <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                            {(c.userId === user.id || isManagerOrAdmin) && (
                              <button onClick={() => handleDeleteComment(c.id)} className="text-neutral-400 hover:text-red-500 transition-all p-0.5 cursor-pointer">
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-neutral-700 leading-normal">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handlePostComment} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Type feedback comment..." 
                    value={newComment} 
                    onChange={(e) => setNewComment(e.target.value)} 
                    required 
                    className="p-3 border border-neutral-200 rounded-xl text-xs flex-1 focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  />
                  <button type="submit" className="p-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl cursor-pointer">
                    <Send size={15} />
                  </button>
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* FORM MODAL (Content creation/editor) */}
      {showFormModal && (
        <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-150 rounded-3xl shadow-xl w-full max-w-2xl h-[92vh] flex flex-col overflow-hidden animate-fade-in relative">
            <button 
              onClick={() => setShowFormModal(false)} 
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-750 cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="p-6 border-b border-neutral-100 flex justify-between items-center pr-12">
              <h3 className="font-black text-neutral-900 text-sm">
                {isEditMode ? 'Modify Content Task' : 'Create Content Task'}
              </h3>
              {checkHasDraft() && (
                <button 
                  onClick={handleRestoreDraft} 
                  className="py-1 px-2.5 border border-purple-500 hover:bg-purple-50 text-purple-600 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                >
                  Restore Draft
                </button>
              )}
            </div>

            <form onSubmit={handleSaveContent} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              
              {/* Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Title</label>
                  <input 
                    type="text" 
                    required 
                    value={formTitle} 
                    onChange={(e) => handleTitleChange(e.target.value)} 
                    placeholder="Content Title"
                    className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Slug</label>
                  <input 
                    type="text" 
                    required 
                    value={formSlug} 
                    onChange={(e) => setFormSlug(e.target.value)} 
                    placeholder="auto-generated-slug"
                    className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  />
                </div>
              </div>

              {/* Category, Tags, Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Type</label>
                  <select 
                    value={formType} 
                    onChange={(e) => setFormType(e.target.value)}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  >
                    <option value="Article">Article</option>
                    <option value="Post">Post</option>
                    <option value="Document">Document</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Category</label>
                  <select 
                    value={formCategory} 
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                  >
                    <option value="Marketing">Marketing</option>
                    <option value="Tech">Tech</option>
                    <option value="Tech Documentation">Tech Documentation</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Tags</label>
                  <input 
                    type="text" 
                    value={formTags} 
                    onChange={(e) => setFormTags(e.target.value)} 
                    placeholder="comma, separated, list"
                    className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                  />
                </div>
              </div>

              {/* Description Brief */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase">Brief Description</label>
                <textarea 
                  value={formDescription} 
                  onChange={(e) => setFormDescription(e.target.value)} 
                  placeholder="Short brief description summary..."
                  rows="2"
                  className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50"
                />
              </div>

              {/* Rich Text Editor Body */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase flex justify-between items-center w-full">
                  Body Content
                  {lastSaved && <span className="text-[9px] text-neutral-400 italic">Saved: {lastSaved}</span>}
                </label>
                {/* Editor Toolbar with Code, Table, and image helpers */}
                <div className="flex gap-1.5 p-2 bg-neutral-100 border border-neutral-250 rounded-t-xl border-b-0">
                  <button type="button" onClick={() => insertFormatting('**', '**')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Bold"><Bold size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('*', '*')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Italic"><Italic size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('# ')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Heading 1"><Heading1 size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('## ')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Heading 2"><Heading2 size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('- ')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Bullet List"><List size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('[', '](url)')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Hyperlink"><Link2 size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('![alt text](', ')') } className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Image"><ImageIcon size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('\n| Header 1 | Header 2 |\n| --- | --- |\n| Row 1 | Row 1 |\n')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Table"><TableIcon size={14} /></button>
                  <button type="button" onClick={() => insertFormatting('\n```javascript\n', '\n```\n')} className="p-1.5 rounded hover:bg-neutral-200 text-neutral-600" title="Code block"><Code size={14} /></button>
                </div>
                <textarea 
                  id="content-body-textarea" 
                  value={formBody} 
                  onChange={(e) => setFormBody(e.target.value)} 
                  placeholder="Draft your main content copywrites..."
                  rows="6"
                  className="p-3 border border-neutral-200 rounded-b-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-neutral-50 font-mono"
                />
              </div>

              {/* Assignment controls (Only for Manager/Admin) */}
              {isManagerOrAdmin ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase">Project Context</label>
                      <select 
                        value={formProjectId} 
                        onChange={(e) => setFormProjectId(e.target.value)}
                        className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                      >
                        <option value="">None (Standalone)</option>
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase">Assign Developer</label>
                      <select 
                        value={formAuthorId} 
                        onChange={(e) => setFormAuthorId(e.target.value)}
                        className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                      >
                        <option value="">Unassigned</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.username} ({u.role})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase">Priority</label>
                      <select 
                        value={formPriority} 
                        onChange={(e) => setFormPriority(e.target.value)}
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
                        value={formDeadline} 
                        onChange={(e) => setFormDeadline(e.target.value)} 
                        className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-3 bg-amber-50 text-amber-700 rounded-xl flex items-center gap-2 text-[11px] border border-amber-100">
                  <AlertTriangle size={15} />
                  <span>Tasks context parameters are locked. Only Manager can assign projects and set deadlines.</span>
                </div>
              )}

              {/* SEO Tags Details Inputs */}
              <div className="flex flex-col gap-3 p-4 bg-neutral-50/50 border border-neutral-200 rounded-2xl mt-2">
                <h4 className="text-[10px] font-bold text-neutral-700 uppercase">Search Engine Optimization (SEO) details</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-neutral-500">SEO Title</label>
                    <input 
                      type="text" 
                      value={formSeoTitle} 
                      onChange={(e) => setFormSeoTitle(e.target.value)} 
                      placeholder="Title tag configuration"
                      className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-neutral-500">SEO Keywords</label>
                    <input 
                      type="text" 
                      value={formSeoKeywords} 
                      onChange={(e) => setFormSeoKeywords(e.target.value)} 
                      placeholder="keywords, comma, separated"
                      className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-neutral-500">SEO Meta Description</label>
                  <textarea 
                    value={formSeoDescription} 
                    onChange={(e) => setFormSeoDescription(e.target.value)} 
                    placeholder="Brief snippets for SERP results layouts..."
                    rows="2"
                    className="p-3 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white transition-all bg-white"
                  />
                </div>
              </div>

              {/* Status and Attach File */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Workflow Status</label>
                  <select 
                    value={formStatus} 
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="p-3 border border-neutral-200 rounded-xl text-xs focus:border-purple-500 focus:bg-white bg-neutral-50"
                    disabled={!isManagerOrAdmin && formStatus !== 'Draft' && formStatus !== 'In Progress'}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Review">Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase">Featured / Attachment File</label>
                  <input 
                    type="file" 
                    onChange={(e) => setAttachmentFile(e.target.files[0])} 
                    className="p-2 border border-neutral-200 rounded-xl text-xs w-full focus:border-purple-500 focus:bg-white bg-neutral-50 cursor-pointer"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 px-5 mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm text-xs font-semibold transition-all cursor-pointer"
              >
                {isEditMode ? 'Update Task Details' : 'Create Content Task'}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Content;
