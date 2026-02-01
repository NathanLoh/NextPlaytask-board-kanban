import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TaskCard } from './TaskCard'

export function KanbanColumn({ id, title, tasks, onEdit, onDelete, onAddTask }) {
  const { setNodeRef } = useDroppable({ id })

  const columnColors = {
    todo: 'bg-gray-50 border-gray-200',
    in_progress: 'bg-blue-50 border-blue-200',
    done: 'bg-green-50 border-green-200',
  }

  const headerColors = {
    todo: 'text-gray-700',
    in_progress: 'text-blue-700',
    done: 'text-green-700',
  }

  return (
    <div className="flex-1 min-w-[300px]">
      <div className={`rounded-lg border-2 ${columnColors[id]} p-4 h-full`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`font-semibold text-lg ${headerColors[id]} flex items-center gap-2`}>
            {title}
            <span className="text-sm font-normal bg-white px-2 py-0.5 rounded-full">
              {tasks.length}
            </span>
          </h2>
          <button
            onClick={() => onAddTask(id)}
            className="text-gray-500 hover:text-gray-700 p-1 hover:bg-white rounded transition-colors"
            title="Add task"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <SortableContext
          id={id}
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div ref={setNodeRef} className="space-y-3 min-h-[200px]">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
            
            {tasks.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-sm">No tasks yet</p>
              </div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}