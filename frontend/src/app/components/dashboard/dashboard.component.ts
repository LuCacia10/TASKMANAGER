import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BoardService } from '../../services/board.service';
import { AuthService } from '../../services/auth.service';
import { NotificationDropdownComponent } from '../notification-dropdown/notification-dropdown.component';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink, NotificationDropdownComponent],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {
    boards: any[] = [];
    loading = true;
    user: any;
    showCreateModal = false;
    newBoardTitle = '';

    constructor(
        private boardService: BoardService,
        private authService: AuthService,
        private cdr: ChangeDetectorRef
    ) {
        this.user = this.authService.currentUserValue;
    }

    ngOnInit() {
        this.loadBoards();
    }

    loadBoards() {
        this.loading = true;
        this.boardService.getBoards().subscribe({
            next: (boards) => {
                this.boards = boards;
                this.loading = false;
                this.cdr.markForCheck();
            },
            error: (error) => {
                console.error('Error fetching boards', error);
                this.loading = false;
                this.cdr.markForCheck();
            }
        });
    }

    createBoard(title: string) {
        if (!title.trim()) return;

        this.boardService.createBoard(title).subscribe({
            next: (board) => {
                this.boards.push(board);
                this.showCreateModal = false;
                this.newBoardTitle = '';
                this.cdr.markForCheck();
            },
            error: (error) => {
                console.error('Error creating board', error);
            }
        });
    }

    logout() {
        this.authService.logout();
        window.location.reload();
    }
}
