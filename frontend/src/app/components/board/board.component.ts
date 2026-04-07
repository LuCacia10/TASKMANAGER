import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BoardService } from '../../services/board.service';
import { ListService } from '../../services/list.service';
import { TaskService } from '../../services/task.service';
import { FormsModule } from '@angular/forms';
import { TaskDialogComponent } from '../task-dialog/task-dialog.component';
import { NotificationDropdownComponent } from '../notification-dropdown/notification-dropdown.component';
import { UserService } from '../../services/user.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
    selector: 'app-board',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, TaskDialogComponent, NotificationDropdownComponent],
    templateUrl: './board.component.html',
    styleUrls: ['./board.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class BoardComponent implements OnInit {
    boardId!: string;
    board: any;
    lists: any[] = [];
    tasksByList: { [listId: string]: any[] } = {};

    loading = true;
    showAddList = false;
    newListTitle = '';

    addingTaskToListId: string | null = null;
    newTaskTitle = '';

    selectedTask: any = null;
    showTaskDialog = false;

    showAddMemberModal = false;
    newMemberEmail = '';
    addMemberError = '';
    searchQuery = '';
    searchResults: any[] = [];
    private searchSubject = new Subject<string>();

    constructor(
        private route: ActivatedRoute,
        private boardService: BoardService,
        private listService: ListService,
        private taskService: TaskService,
        private userService: UserService,
        private cdr: ChangeDetectorRef
    ) {
        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            switchMap(query => this.userService.searchUsers(query))
        ).subscribe(results => {
            this.searchResults = results.filter(u => !this.board?.members?.some((m: any) => m._id === u._id));
            this.cdr.markForCheck();
        });
    }

    ngOnInit() {
        this.boardId = this.route.snapshot.paramMap.get('id')!;
        this.loadBoardData();
    }

    loadBoardData() {
        this.loading = true;

        // Load Board Details
        this.boardService.getBoard(this.boardId).subscribe(board => {
            this.board = board;
            this.cdr.markForCheck();

            // Load Lists
            this.listService.getListsByBoard(this.boardId).subscribe(lists => {
                this.lists = lists;

                // Load Tasks for each list
                let loadedLists = 0;
                if (lists.length === 0) {
                    this.loading = false;
                }

                lists.forEach((list: any) => {
                    this.taskService.getTasksByList(list._id).subscribe(tasks => {
                        this.tasksByList[list._id] = tasks;
                        loadedLists++;
                        if (loadedLists === lists.length) {
                            this.loading = false;
                        }
                        this.cdr.markForCheck();
                    });
                });
            });
        });
    }

    createList() {
        if (!this.newListTitle.trim()) return;

        this.listService.createList(this.boardId, this.newListTitle).subscribe(newList => {
            this.lists.push(newList);
            this.tasksByList[newList._id] = [];
            this.newListTitle = '';
            this.showAddList = false;
            this.cdr.markForCheck();
        });
    }

    initAddTask(listId: string) {
        this.addingTaskToListId = listId;
        this.newTaskTitle = '';
    }

    createTask(listId: string) {
        if (!this.newTaskTitle.trim()) {
            this.addingTaskToListId = null;
            return;
        }

        this.taskService.createTask(listId, { title: this.newTaskTitle }).subscribe(newTask => {
            if (!this.tasksByList[listId]) {
                this.tasksByList[listId] = [];
            }
            this.tasksByList[listId].push(newTask);
            this.addingTaskToListId = null;
            this.newTaskTitle = '';
            this.cdr.markForCheck();
        });
    }

    openTaskDialog(task: any) {
        this.selectedTask = task;
        this.showTaskDialog = true;
    }

    closeTaskDialog() {
        this.showTaskDialog = false;
        this.selectedTask = null;
        this.cdr.markForCheck();
    }

    onTaskUpdated(updatedTask: any) {
        const listId = updatedTask.listId;
        if (this.tasksByList[listId]) {
            const index = this.tasksByList[listId].findIndex((t: any) => t._id === updatedTask._id);
            if (index > -1) {
                this.tasksByList[listId][index] = updatedTask;
                this.cdr.markForCheck();
            }
        }
    }

    openAddMemberModal() {
        this.showAddMemberModal = true;
        this.searchQuery = '';
        this.searchResults = [];
        this.cdr.markForCheck();
    }

    closeAddMemberModal() {
        this.showAddMemberModal = false;
        this.addMemberError = '';
        this.searchQuery = '';
        this.searchResults = [];
        this.cdr.markForCheck();
    }

    onSearchChange(query: string) {
        this.searchQuery = query;
        if (query.length > 1) {
            this.searchSubject.next(query);
        } else {
            this.searchResults = [];
            this.cdr.markForCheck();
        }
    }

    selectUser(user: any) {
        this.newMemberEmail = user.email;
        this.searchQuery = user.email;
        this.searchResults = [];
        this.cdr.markForCheck();
    }

    addMember() {
        if (!this.newMemberEmail.trim()) return;
        this.addMemberError = '';

        this.boardService.addMember(this.boardId, this.newMemberEmail).subscribe({
            next: () => {
                this.showAddMemberModal = false;
                this.newMemberEmail = '';
                this.loadBoardData(); // Reload to safely populate the actual member objects
            },
            error: (err) => {
                this.addMemberError = err.error?.message || 'Erreur lors de l\'ajout';
                this.cdr.markForCheck();
            }
        });
    }
}
