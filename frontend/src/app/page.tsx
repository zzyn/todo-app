'use client';

import { useState, useEffect } from 'react';
import { Plus, CheckCircle2, Circle, Trash2, Edit3, X } from 'lucide-react';
import { useTodos } from '@/hooks/useTodos';
import { Todo, CreateTodoData, UpdateTodoData, SearchTodoData } from '@/types/todo';

export default function Home() {
  const { todos, loading, error, createTodo, updateTodo, deleteTodo, toggleTodoStatus, refetch } = useTodos();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<string | null>(null);
  const [newTodo, setNewTodo] = useState<CreateTodoData>({
    name: '',
    description: '',
    dueDate: '',
    status: 'Not Started' as const,
    priority: 'Medium' as const,
    tags: [] as string[]
  });
  const [editForm, setEditForm] = useState<UpdateTodoData>({
    name: '',
    description: '',
    dueDate: '',
    status: 'Not Started' as const,
    priority: 'Medium' as const,
    tags: [] as string[]
   });

  const [userId, setUserId] = useState<string>('guest-user-001'); // Simulated user id

  const [searchTerm, setSearchTerm] = useState<SearchTodoData>();

  const handleSearchTodo = async (e: React.FormEvent) => {
    // e.preventDefault();
    if(!searchTerm) return;

    try {
      await refetch(searchTerm);
    } catch (error) {
      console.error('Failed to search todos:', error);
    }
  }

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.name.trim()) return;

    try {
      await createTodo(newTodo);
      setNewTodo({ name: '', description: '', dueDate: '', status: 'Not Started', priority: 'Medium', tags: []});
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create todo:', error);
    }
  };

  const handleUpdateTodo = async (id: string) => {
    if (!editForm.name?.trim()) return;

    try {
      await updateTodo(id, editForm);
      setEditingTodo(null);
      setEditForm({ name: '', description: '', dueDate: '', status: 'Not Started', priority: 'Medium', tags: []});
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    if (confirm('Are you sure you want to delete this todo?')) {
      try {
        await deleteTodo(id);
      } catch (error) {
        console.error('Failed to delete todo:', error);
      }
    }
  };

  const startEditing = (todo: any) => {
    setEditingTodo(todo._id);
    setEditForm({ name: todo.name, description: todo.description || '', dueDate: todo.dueDate || '', status: todo.status, priority: todo.priority, tags: todo.tags });
  };

  const cancelEditing = () => {
    setEditingTodo(null);
    setEditForm({ name: '', description: '', dueDate: '', status: 'Not Started', priority: 'Medium', tags: []});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading todos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Todo App</h1>
          <p className="text-sm text-gray-700">User ID: {userId}</p>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {/* Search Button */}
          <div className="mb-6 text-center grid-cols-2">
            <button
              onClick={(e) => handleSearchTodo(e)}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200"
            >
              Search
            </button>
          </div>

          <div className="mb-6 text-center grid-cols-2"> </div>

          {/* Create Todo Button */}
          <div className="mb-6 text-center grid-cols-2">
            <button
              onClick={() => setShowCreateForm(true)}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors duration-200"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add New Todo
            </button>
          </div>

        </div>


        {/* Create Todo Form */}
        {showCreateForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create New Todo</h3>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTodo} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  id="name"
                  value={newTodo.name}
                  onChange={(e) => setNewTodo({ ...newTodo, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter todo name"
                  required
                />
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  value={newTodo.description}
                  onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter todo description (optional)"
                  rows={3}
                />
              </div>
              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  value={newTodo.dueDate}
                  onChange={(e) => setNewTodo({...newTodo, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter todo due date (optional)"
                />
              </div>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  id="status"
                  value={newTodo.status}
                  onChange={(e) => setNewTodo({...newTodo, status: e.target.value as Todo['status']})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700">Priority</label>
                <select
                  id="priority"
                  value={newTodo.priority}
                  onChange={(e) => setNewTodo({...newTodo, priority: e.target.value as Todo['priority']})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags</label>
                <textarea
                  id="tags"
                  value={newTodo.tags.join(',')}
                  onChange={(e) => setNewTodo({...newTodo, tags: e.target.value.split(',')})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter todo tags (optional). Separate tags with commas. for example: work, urgent"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Create Todo
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="mt-8">
          <h3 className="text-md font-medium text-gray-900 mb-2">Filters</h3>
          <div className="mt-2 space-y-2">
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              value={searchTerm?.status}
              onChange={(e) => setSearchTerm({ ...searchTerm, status: e.target.value === 'All' ? undefined : (e.target.value as SearchTodoData['status'])})}
              className="mt-2 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            >
              <option value="All">All</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="mt-2 space-y-2">
            <label className="block text-sm font-medium text-gray-700">Priority</label>
            <select
              value={searchTerm?.priority}
              onChange={(e) => setSearchTerm({ ...searchTerm, priority: e.target.value === 'All' ? undefined : (e.target.value as SearchTodoData['priority'])})}
              className="mt-2 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            >
              <option value="All">All</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="mt-2 space-y-2">
            <label className="block text-sm font-medium text-gray-700">Sort By</label>
            <select
              value={searchTerm?.sortBy}
              onChange={(e) => setSearchTerm({ ...searchTerm, sortBy: e.target.value as SearchTodoData['sortBy']})}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            >
              <option value="createdAt">Created At</option>
              <option value="dueDate">Due Date</option>
              <option value="name">Name</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>

        {/* Todos List */}
        <div className="mt-8 space-y-4">
          {todos.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <CheckCircle2 className="w-16 h-16 mx-auto" />
              </div>
              <p className="text-gray-500 text-lg">No todos yet. Create your first todo to get started!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo._id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200"
              >
                {editingTodo === todo._id ? (
                  // Edit Form
                  <div className="space-y-4">
                    <div>
                      <label htmlFor={`edit-name-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        id={`edit-name-${todo._id}`}
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-description-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        id={`edit-description-${todo._id}`}
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-dueDate-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                      <input
                        type="date"
                        id={`edit-dueDate-${todo._id}`}
                        value={editForm.dueDate}
                        onChange={(e) => setEditForm({...editForm, dueDate: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Enter todo due date (optional)"
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-status-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        id={`edit-status-${todo._id}`}
                        value={editForm.status}
                        onChange={(e) => setEditForm({...editForm, status: e.target.value as Todo['status']})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`edit-priority-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                      <select
                        id={`edit-priority-${todo._id}`}
                        value={editForm.priority}
                        onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as Todo['priority'] })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`edit-tags-${todo._id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Tags
                      </label>
                      <textarea
                        id={`edit-tags-${todo._id}`}
                        value={editForm.tags.join(', ')}
                        onChange={(e) => setEditForm({ ...editForm, tags: e.target.value.split(', ') })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                        placeholder="Enter todo tags (optional). Separate tags with commas. for example: work, urgent"
                      />
                    </div>
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={cancelEditing}
                        className="px-3 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpdateTodo(todo._id)}
                        className="px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  // Todo Display
                  <div className="flex items-start space-x-4">
                    <select
                           value={todo.status}
                           onChange={(e) => toggleTodoStatus(todo._id, e.target.value as Todo['status'])}
                           className="mt-1 text-indigo-400 hover:text-indigo-600 transition-colors duration-200"
                         >
                           <option value="Not Started">Not Started</option>
                           <option value="In Progress">In Progress</option>
                           <option value="Completed">Completed</option>
                    </select>

                    <div className="flex-1 min-w-0">
                      <h3 className={`text-lg font-medium ${
                        todo.status === 'Completed' ? 'text-gray-500 line-through' : 'text-gray-900'
                      }`}>
                        {todo.name}
                      </h3>

                      {todo.description && (
                        <p className={`mt-2 text-gray-600 ${
                          todo.status === 'Completed' ? 'line-through text-gray-500' : 'text-gray-900'
                        }`}>
                          {todo.description}
                        </p>
                      )}

                      <p className="text-sm text-gray-400 mt-2">
                        <span>Created At: {new Date(todo.createdAt).toLocaleDateString()}</span>

                        {todo.updatedAt && (
                           <span className={'inline-block ml-2'}>| Updated At: {new Date(todo.updatedAt).toLocaleDateString()}</span>
                        )}
                        {todo.dueDate && (
                           <span className={'inline-block ml-2'}>| Due Date: {new Date(todo.dueDate).toLocaleDateString()}</span>
                        )}
                      </p>

                      {todo.tags && todo.tags.length > 0 && (
                           <div className="mt-2">
                             {todo.tags.map(tag => (
                               <span key={tag} className="inline-block bg-gray-200 rounded-full px-3 py-1 text-xs font-semibold text-gray-700 mr-2">
                                 #{tag}
                               </span>
                             ))}
                           </div>
                      )}

                      <p className={`mt-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        todo.status === 'Not Started' ? 'bg-gray-100 text-gray-800' :
                        todo.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {todo.status}
                      </p>
                      <span className={'inline-block ml-2'}></span>
                      <p className={`mt-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        todo.priority === 'High' ? 'bg-red-100 text-red-800' :
                        todo.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {todo.priority}
                      </p>

                    </div>

                    <div className="flex space-x-2">

                      <button
                        onClick={() => startEditing(todo)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors duration-200"
                        title="Edit todo"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteTodo(todo._id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200"
                        title="Delete todo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
