import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class TaskService {
    private apiUrl = `${environment.apiUrl}/tasks`;

    constructor(private http: HttpClient) { }

    getTasksByList(listId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/list/${listId}`);
    }

    createTask(listId: string, task: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/list/${listId}`, task);
    }

    updateTask(taskId: string, taskUpdates: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${taskId}`, taskUpdates);
    }

    deleteTask(taskId: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${taskId}`);
    }

    getTaskHistory(taskId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${taskId}/history`);
    }
}
