import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ListService {
    private apiUrl = `${environment.apiUrl}/lists`;

    constructor(private http: HttpClient) { }

    getListsByBoard(boardId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/board/${boardId}`);
    }

    createList(boardId: string, title: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/board/${boardId}`, { title });
    }

    updateListOrder(lists: any[]): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/order`, { lists });
    }

    deleteList(id: string): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`);
    }
}
