"use client";

import {
  DndContext,
  DragOverlay,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { STATUS_LABELS, STATUSES, type BoardTask, type TaskStatus } from "@/lib/types";
import { StatusDot } from "./status";
import { COLUMN_COLOR, TaskCard } from "./task-card";

type OnMove = (task: BoardTask, status: TaskStatus) => void;
type HrefOf = (task: BoardTask) => string;

type DraggableCardProps = { task: BoardTask; dropped: boolean; hrefOf?: HrefOf; onMove: OnMove };

function DraggableCard({ task, dropped, hrefOf, onMove }: DraggableCardProps) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: task.id });
  return (
    <motion.li
      layoutId={task.id}
      // A dragged card is already where it was dropped; one moved by its button glides there.
      transition={dropped ? { duration: 0 } : { type: "spring", duration: 0.5, bounce: 0.15 }}
    >
      <div
        ref={setNodeRef}
        {...listeners}
        className={`cursor-grab touch-manipulation rounded-control select-none [-webkit-touch-callout:none] ${isDragging ? "opacity-35" : ""}`}
      >
        <TaskCard
          task={task}
          href={hrefOf?.(task)}
          onMove={(status) => onMove(task, status)}
        />
      </div>
    </motion.li>
  );
}

type ColumnProps = {
  status: TaskStatus;
  tasks: BoardTask[];
  droppedId: string | null;
  hrefOf?: HrefOf;
  onMove: OnMove;
};

function Column({ status, tasks, droppedId, hrefOf, onMove }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={`rounded-panel p-3 ring-2 transition-shadow ring-inset max-md:w-[84%] max-md:shrink-0 max-md:snap-start ${COLUMN_COLOR[status]} ${isOver ? "ring-coal" : "ring-transparent"}`}
    >
      <h3 className="flex items-center gap-2 px-1 pt-1 pb-3 font-bold">
        <StatusDot status={status} />
        {STATUS_LABELS[status]}
        <span className="ml-auto text-[13px] font-semibold text-muted tabular-nums">
          {tasks.length}
        </span>
      </h3>
      {tasks.length === 0 ? (
        <p className="rounded-control border border-dashed border-ink/25 px-4 py-8 text-center text-[13px] text-muted">
          Drop a task here
        </p>
      ) : (
        <ul className="space-y-2.5">
          {tasks.map((task) => (
            <DraggableCard
              key={task.id}
              task={task}
              dropped={task.id === droppedId}
              hrefOf={hrefOf}
              onMove={onMove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

type Props = {
  tasks: BoardTask[];
  /** The page of a task, when its title should link to it */
  hrefOf?: HrefOf;
  onMove: OnMove;
};

/** Tasks in a column per status. Drag a card, or press its button, to change the status. */
export function TaskBoard({ tasks, hrefOf, onMove }: Props) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [droppedId, setDroppedId] = useState<string | null>(null);
  const sensors = useSensors(
    // A short press or a small movement is still a click, and a swipe still scrolls.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );
  const dragged = tasks.find((task) => task.id === draggedId);

  function handleDragEnd({ active, over }: DragEndEvent) {
    setDraggedId(null);
    const task = tasks.find(({ id }) => id === active.id);
    if (!task || !over || over.id === task.status) return;
    setDroppedId(task.id);
    onMove(task, over.id as TaskStatus);
  }

  return (
    <DndContext
      id="task-board"
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={({ active }) => setDraggedId(String(active.id))}
      onDragCancel={() => setDraggedId(null)}
      onDragEnd={handleDragEnd}
    >
      <LayoutGroup>
        {/* Phones show one column and the edge of the next. Snapping would fight with dragging. */}
        <motion.div
          layoutScroll
          className={`flex gap-3 max-md:-mx-4 max-md:overflow-x-auto max-md:scroll-px-4 max-md:px-4 max-md:[scrollbar-width:none] md:grid md:grid-cols-3 md:gap-4 ${dragged ? "" : "snap-x snap-mandatory"}`}
        >
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              droppedId={droppedId}
              hrefOf={hrefOf}
              onMove={(task, next) => {
                setDroppedId(null);
                onMove(task, next);
              }}
            />
          ))}
        </motion.div>
      </LayoutGroup>
      <DragOverlay dropAnimation={null}>
        {dragged && (
          <div className="rotate-2 cursor-grabbing rounded-control shadow-overlay">
            <TaskCard task={dragged} onMove={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
