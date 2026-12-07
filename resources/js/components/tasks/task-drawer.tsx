import { lazy, Suspense, useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskDueDatePicker } from './task-due-date-picker';
import { Label } from '@/components/ui/label';
const TaskEditor = lazy(() => import('./task-editor').then(({ TaskEditor }) => ({ default: TaskEditor })));
import { TaskAttachments } from './task-attachments';
import { PrioritySelector } from './priority-selector';
import { ProjectSelector } from './project-selector';
import type { TaskProject } from '@/types/task';
import { UserAssignment } from './user-assignment';
import { Task, TaskPriority } from '@/types/task';
import { X, Trash2, LoaderCircle } from 'lucide-react';
import { crmFeedback } from '@/lib/crm-motion';

interface TaskDrawerProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableUsers: Array<{ id: number; name: string; email: string; avatar: string | null }>;
  availableProjects: TaskProject[];
  onFilesChanged?: () => void;
}

export function TaskDrawer({ task, open, onOpenChange, availableUsers, availableProjects, onFilesChanged }: TaskDrawerProps) {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loadedTaskId, setLoadedTaskId] = useState<number | null>(null);
  const { data, setData, patch, delete: destroy, processing, reset } = useForm({
    task_id: 0,
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
    due_date: '',
    assigned_user_ids: [] as number[],
    project_ids: [] as number[],
  });

  useEffect(() => {
    if (task) {
      setData({
        task_id: task.id,
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        due_date: task.due_date,
        assigned_user_ids: task.assigned_users.map(u => u.id),
        project_ids: (task.projects || []).filter(p => availableProjects.some(available => available.id === p.id)).map(p => p.id),
      });
      setLoadedTaskId(task.id);
    } else {
      setLoadedTaskId(null);
    }
  }, [task, availableProjects]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || uploadingImage) return;

    patch('/tasks', {
      preserveScroll: true,
      onSuccess: () => {
        onOpenChange(false);
        reset();
        crmFeedback('Changes saved');
      },
    });
  };

  const handleDelete = () => {
    if (!task || uploadingImage) return;
    if (!confirm('Are you sure you want to delete this task?')) return;

    destroy('/tasks', {
      preserveScroll: true,
      onSuccess: () => {
        onOpenChange(false);
        reset();
      },
    });
  };

  const handleAssignUser = (userId: number) => {
    setData('assigned_user_ids', [...data.assigned_user_ids, userId]);
  };

  const handleUnassignUser = (userId: number) => {
    setData('assigned_user_ids', data.assigned_user_ids.filter(id => id !== userId));
  };

  if (!task) return null;

  return (
    <Drawer open={open} onOpenChange={(next) => { if (!next && uploadingImage) return; onOpenChange(next); }} direction="right" >
      <DrawerContent className="h-full w-full sm:min-w-[600px] ml-auto rounded-none outline-0">
        {/* Compact Header */}
        <div className="crm-reveal flex shrink-0 items-center justify-between px-6 pt-4">
          <DrawerTitle className="text-lg font-light tracking-tight">Edit Task</DrawerTitle>
          <DrawerDescription className="sr-only">
            Edit task details, description, and due date
          </DrawerDescription>
          <DrawerClose asChild>
            <Button type="button" variant="ghost" size="icon" disabled={uploadingImage} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </DrawerClose>
        </div>

        <form onSubmit={handleSubmit} data-vaul-no-drag className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Scrollable Content */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6">
            <div className="crm-drawer-reveal space-y-6">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">Title</Label>
                <Input
                  id="title"
                  value={data.title}
                  onChange={(e) => setData('title', e.target.value)}
                  placeholder="Task title"
                  className="text-[15px]"
                  disabled={processing}
                />
              </div>

              {/* Shared task metadata controls: the same layout on Tasks and Projects. */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <PrioritySelector
                  value={data.priority}
                  onChange={(value) => setData('priority', value)}
                  disabled={processing}
                />
                <ProjectSelector
                  projects={availableProjects}
                  value={data.project_ids}
                  onChange={(ids) => setData('project_ids', ids)}
                  disabled={processing}
                />
              </div>

              {/* Assigned Users */}
              <div className="space-y-2 flex gap-4 items-center">
                <Label className="text-sm font-medium">Assigned Users</Label>
                <UserAssignment
                  assignedUsers={availableUsers.filter(u => 
                    data.assigned_user_ids.includes(u.id)
                  )}
                  availableUsers={availableUsers}
                  onAssign={handleAssignUser}
                  onUnassign={handleUnassignUser}
                  disabled={processing}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                {loadedTaskId === task.id ? <Suspense fallback={<div className="min-h-44 rounded-xl bg-muted/30" />}>
                  <TaskEditor
                    key={task.id}
                    taskId={task.id}
                    content={data.description}
                    onChange={(content) => setData('description', content)}
                    onUploadingChange={setUploadingImage}
                    placeholder="Add a description..."
                  />
                </Suspense> : <div className="min-h-44 rounded-xl bg-muted/30" />}
              </div>

              {/* Compact inline files and links, shared between Tasks and Projects. */}
              <TaskAttachments key={task.id} taskId={task.id} onFilesChanged={onFilesChanged} />

              {/* Due Date */}
              <div className="space-y-2">
                <Label htmlFor="due_date" className="text-sm font-medium">Due Date</Label>
                <TaskDueDatePicker
                  value={data.due_date}
                  onChange={(date) => setData('due_date', date)}
                  disabled={processing}
                />
              </div>
            </div>
          </div>

          {/* Compact Footer */}
          <div className="shrink-0 px-6 pb-3">
            <div className="flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDelete}
                disabled={processing || uploadingImage}
                className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
              <div className="flex gap-2">
                <DrawerClose asChild>
                  <Button type="button" variant="outline" size="sm" disabled={processing || uploadingImage}>
                    Cancel
                  </Button>
                </DrawerClose>
                <Button type="submit" size="sm" className="crm-press min-w-20" aria-busy={processing || uploadingImage} disabled={processing || uploadingImage}>
                  <span key={processing ? "saving" : uploadingImage ? "uploading" : "idle"} className="crm-state-icon inline-flex items-center gap-1.5">
                    {(processing || uploadingImage) && <LoaderCircle aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />}
                    {processing ? "Saving…" : uploadingImage ? "Uploading image…" : "Save"}
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}