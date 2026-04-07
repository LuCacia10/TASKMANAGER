import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BoardService {
    private apiUrl = `${environment.apiUrl}/boards`;

    constructor(private http: HttpClient) { }

    getBoards(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    getBoard(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}`);
    }

    createBoard(title: string): Observable<any> {
        return this.http.post<any>(this.apiUrl, { title });
    }

    addMember(boardId: string, email: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/${boardId}/members`, { email });
    }
}
