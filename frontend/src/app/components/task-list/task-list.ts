import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Auth } from '../../services/auth';
import { Router } from '@angular/router';
import { Task } from '../../models/task';
import { TaskService } from '../../services/task-service';

@Component({
  selector: 'app-task-list',
  standalone: false,
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})

export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  taskForm: FormGroup;
  editingId: number | null = null;
  errorMessage = '';
  successMessage = '';

  constructor(
    private taskService: TaskService,
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required]],
      description: [''],
      completed: [false]
    });
  }

  get f() {
    return this.taskForm.controls;
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks() {
    this.errorMessage = '';
    this.taskService.getTasks().subscribe({
      next: (data) => (this.tasks = data),
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Error loading tasks (maybe not logged in).';
      }
    });
  }

  onSubmit() {
    this.errorMessage = '';
    this.successMessage = '';

    if (this.taskForm.invalid) {
      this.errorMessage = 'Title is required';
      return;
    }

    const task: Task = this.taskForm.value;

    if (this.editingId == null) {
      // Create new task
      this.taskService.createTask(task).subscribe({
        next: (created) => {
          this.successMessage = 'Task created';
          this.tasks.push(created);
          this.taskForm.reset({ completed: false });
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Error creating task';
        }
      });
    } else {
      // Update existing task
      this.taskService.updateTask(this.editingId, task).subscribe({
        next: (updated) => {
          this.successMessage = 'Task updated';
          const index = this.tasks.findIndex((t) => t.id === this.editingId);
          if (index > -1) {
            this.tasks[index] = updated;
          }
          this.cancelEdit();
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Error updating task';
        }
      });
    }
  }

  editTask(task: Task) {
    this.editingId = task.id ?? null;
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      completed: task.completed
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.taskForm.reset({ completed: false });
  }

  deleteTask(task: Task) {
    if (!task.id) return;

    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.tasks = this.tasks.filter((t) => t.id !== task.id);
        this.successMessage = 'Task deleted';
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Error deleting task';
      }
    });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        // even if error, clear local
        this.authService.logoutLocalOnly();
        this.router.navigate(['/login']);
      }
    });
  }
}

