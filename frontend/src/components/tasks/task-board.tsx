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
import { Check, Play, RotateCcw, type LucideIcon } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { STATUS_LABELS, STATUSES, type BoardTask, type TaskStatus } from "@/lib/types";
import { Deadline } from "./deadline";
import { StatusDot } from "./status";

// The button on a card, for people who don't drag: keyboard, screen reader, or one thumb
const NEXT: Record<TaskStatus, { status: TaskStatus; label: string; icon: LucideIcon }> = {
  todo: { status: "in_progress", label: "Start", icon: Play },
  in_progress: { status: "done", label: "Finish", icon: Check },
  done: { status: "todo", label: "Reopen", icon: RotateCcw },
};

const COLUMN: Record<TaskStatus, string> = {
  todo: "bg-todo-soft",
  in_progress: "bg-progress-soft",
  done: "bg-done-soft",
};

type OnMove = (task: BoardTask, status: TaskStatus) => void;

function Card({ task, onMove }: { task: BoardTask; onMove?: OnMove }) {
  const next = NEXT[task.status];
  return (
    <div className="rounded-control bg-white p-3.5 shadow-panel">
      <p className="font-semibold wrap-anywhere">{task.title}</p>
      <p className="mt-1 text-[13px] text-muted">
        <Deadline task={task} />
      </p>
      <div className="mt-3 flex items-center gap-2">
        <Avatar name={task.assignee.name} />
        <span className="min-w-0 flex-1 truncate text-[13px] text-muted">{task.assignee.name}</span>
        <button
          type="button"
          onClick={() => onMove?.(task, next.status)}
          aria-label={`${next.label}: ${task.title}`}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-canvas px-3 text-[13px] font-semibold transition hover:bg-sun active:scale-95"
        >
          <next.icon className="size-3.5" aria-hidden />
          {next.label}
        </button>
      </div>
    </div>
  );
}

type DraggableCardProps = { task: BoardTask; dropped: boolean; onMove: OnMove };

function DraggableCard({ task, dropped, onMove }: DraggableCardProps) {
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
        className={`cursor-grab touch-manipulation rounded-control select-none ${isDragging ? "opacity-35" : ""}`}
      >
        <Card task={task} onMove={onMove} />
      </div>
    </motion.li>
  );
}

type ColumnProps = {
  status: TaskStatus;
  tasks: BoardTask[];
  droppedId: string | null;
  onMove: OnMove;
};

function Column({ status, tasks, droppedId, onMove }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={`rounded-panel p-3 ring-2 transition-shadow ring-inset ${COLUMN[status]} ${isOver ? "ring-coal" : "ring-transparent"}`}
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
              onMove={onMove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Tasks in a column per status. Drag a card, or press its button, to change the status. */
export function TaskBoard({ tasks, onMove }: { tasks: BoardTask[]; onMove: OnMove }) {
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
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              droppedId={droppedId}
              onMove={(task, next) => {
                setDroppedId(null);
                onMove(task, next);
              }}
            />
          ))}
        </div>
      </LayoutGroup>
      <DragOverlay dropAnimation={null}>
        {dragged && (
          <div className="rotate-2 cursor-grabbing rounded-control shadow-overlay">
            <Card task={dragged} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
