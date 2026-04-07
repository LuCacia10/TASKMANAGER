import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';

@Component({
    selector: 'app-task-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './task-dialog.component.html',
    styleUrls: ['./task-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskDialogComponent implements OnInit {
    @Input() task: any;
    @Input() boardMembers: any[] = [];
    @Output() close = new EventEmitter<void>();
    @Output() taskUpdated = new EventEmitter<any>();

    editedTask: any;
    history: any[] = [];

    constructor(
        private taskService: TaskService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        // Deep copy for editing
        this.editedTask = JSON.parse(JSON.stringify(this.task));
        this.loadHistory();
        this.cdr.markForCheck();
    }

    loadHistory() {
        this.taskService.getTaskHistory(this.task._id).subscribe(history => {
            this.history = history;
            this.cdr.markForCheck();
        });
    }

    save() {
        const payload = { ...this.editedTask };
        payload.assignees = this.editedTask.assignees.map((a: any) => a._id || a);

        this.taskService.updateTask(this.task._id, payload).subscribe(updatedTask => {
            this.taskUpdated.emit(updatedTask);
            this.close.emit();
        });
    }

    toggleAssignee(userId: string) {
        // Handle both raw IDs and populated objects
        const index = this.editedTask.assignees.findIndex((a: any) => (a._id || a) === userId);
        if (index > -1) {
            this.editedTask.assignees.splice(index, 1);
        } else {
            this.editedTask.assignees.push(userId);
        }
        this.cdr.markForCheck();
    }

    hasAssignee(userId: string): boolean {
        return this.editedTask.assignees.some((a: any) => (a._id || a) === userId);
    }
}
