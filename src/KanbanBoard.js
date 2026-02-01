import React, { useState, useEffect } from 'react'
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { supabase } from './supabaseClient'
import { KanbanColumn } from './KanbanColumn'
import { TaskModal } from './TaskModal'
import { TaskCard } from './TaskCard'

export function KanbanBoard({ user }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTask, setActiveTask] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [modalInitialStatus, setModalInitialStatus] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  useEffect(() => {
    if (user) {
      fetchTasks()
    }
  }, [user])

  async function fetchTasks() {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  async function createTask(taskData) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([{ ...taskData, user_id: user.id }])
        .select()

      if (error) throw error
      setTasks([...tasks, data[0]])
    } catch (error) {
      console.error('Error creating task:', error)
      alert('Failed to create task')
    }
  }

  async function updateTask(taskId, updates) {
    try {
      const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)

      if (error) throw error
      
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ))
    } catch (error) {
      console.error('Error updating task:', error)
      alert('Failed to update task')
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)

      if (error) throw error
      setTasks(tasks.filter(task => task.id !== taskId))
    } catch (error) {
      console.error('Error deleting task:', error)
      alert('Failed to delete task')
    }
  }

  const handleDragStart = (event) => {
    const { active } = event
    const task = tasks.find(t => t.id === active.id)
    setActiveTask(task)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeTask = tasks.find(t => t.id === active.id)
    const overColumn = over.id

    // If dropped on a column (not another task)
    if (['todo', 'in_progress', 'done'].includes(overColumn)) {
      if (activeTask.status !== overColumn) {
        updateTask(active.id, { status: overColumn })
      }
    } else {
      // Dropped on another task
      const overTask = tasks.find(t => t.id === over.id)
      if (overTask && activeTask.status !== overTask.status) {
        updateTask(active.id, { status: overTask.status })
      }
    }
  }

  const handleSaveTask = (taskData) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData)
    } else {
      createTask(taskData)
    }
  }

  const handleEditTask = (task) => {
    setEditingTask(task)
    setModalInitialStatus(null)
    setIsModalOpen(true)
  }

  const handleAddTask = (status) => {
    setEditingTask(null)
    setModalInitialStatus(status)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingTask(null)
    setModalInitialStatus(null)
  }

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tasks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Task Board</h1>
              <p className="text-sm text-gray-500 mt-1">Manage your tasks efficiently</p>
            </div>
            <button
              onClick={() => handleAddTask('todo')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-4">
            <KanbanColumn
              id="todo"
              title="To Do"
              tasks={getTasksByStatus('todo')}
              onEdit={handleEditTask}
              onDelete={deleteTask}
              onAddTask={handleAddTask}
            />
            <KanbanColumn
              id="in_progress"
              title="In Progress"
              tasks={getTasksByStatus('in_progress')}
              onEdit={handleEditTask}
              onDelete={deleteTask}
              onAddTask={handleAddTask}
            />
            <KanbanColumn
              id="done"
              title="Done"
              tasks={getTasksByStatus('done')}
              onEdit={handleEditTask}
              onDelete={deleteTask}
              onAddTask={handleAddTask}
            />
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="rotate-3 opacity-90">
                <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleSaveTask}
        task={editingTask}
        initialStatus={modalInitialStatus}
      />
    </div>
  )
}