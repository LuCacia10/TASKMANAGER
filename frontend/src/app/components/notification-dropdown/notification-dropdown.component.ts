import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
    selector: 'app-notification-dropdown',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './notification-dropdown.component.html',
    styleUrls: ['./notification-dropdown.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationDropdownComponent implements OnInit {
    notifications: any[] = [];
    unreadCount = 0;
    isOpen = false;

    constructor(
        private notificationService: NotificationService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.loadNotifications();
    }

    loadNotifications() {
        this.notificationService.getNotifications().subscribe(data => {
            this.notifications = data;
            this.unreadCount = this.notifications.filter(n => !n.readStatus).length;
            this.cdr.markForCheck();
        });
    }

    toggleDropdown() {
        this.isOpen = !this.isOpen;
        this.cdr.markForCheck();
    }

    markAsRead(id: string, event: Event) {
        event.stopPropagation();
        this.notificationService.markAsRead(id).subscribe(() => {
            const notif = this.notifications.find(n => n._id === id);
            if (notif && !notif.readStatus) {
                notif.readStatus = true;
                this.unreadCount = Math.max(0, this.unreadCount - 1);
            }
            this.cdr.markForCheck();
        });
    }
}
