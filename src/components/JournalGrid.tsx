import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { Journal } from '../data/journals'
import type { ViewMode } from '../lib/store'
import { JournalCard, JournalRow } from './JournalCard'

interface JournalGridProps {
  journals: Journal[]
  view: ViewMode
  reorderMode?: boolean
  onReorder?: (newIds: string[]) => void
}

export function JournalGrid({ journals, view, reorderMode = false, onReorder }: JournalGridProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 140, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    if (!onReorder) return
    const { active, over } = event
    if (!over || active.id === over.id) return
    const ids = journals.map((j) => j.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(arrayMove(ids, oldIndex, newIndex))
  }

  const content =
    view === 'list' ? (
      <div className="flex flex-col gap-2">
        {journals.map((j) => (
          <JournalRow key={j.id} journal={j} reorderMode={reorderMode} />
        ))}
      </div>
    ) : (
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 sm:gap-x-5 sm:gap-y-7">
        {journals.map((j) => (
          <JournalCard key={j.id} journal={j} reorderMode={reorderMode} />
        ))}
      </div>
    )

  if (!reorderMode || !onReorder) return content

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={journals.map((j) => j.id)}
        strategy={view === 'list' ? verticalListSortingStrategy : rectSortingStrategy}
      >
        {content}
      </SortableContext>
    </DndContext>
  )
}
