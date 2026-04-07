import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;

    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient) {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            this.currentUserSubject.next(JSON.parse(savedUser));
        }
    }

    public get currentUserValue(): any {
        return this.currentUserSubject.value;
    }

    login(email: string, password: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/login`, { email, password })
            .pipe(
                tap(user => {
                    if (user && user.token) {
                        localStorage.setItem('user', JSON.stringify(user));
                        this.currentUserSubject.next(user);
                    }
                })
            );
    }

    register(username: string, email: string, password: string): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/register`, { username, email, password })
            .pipe(
                tap(user => {
                    if (user && user.token) {
                        localStorage.setItem('user', JSON.stringify(user));
                        this.currentUserSubject.next(user);
                    }
                })
            );
    }

    logout() {
        localStorage.removeItem('user');
        this.currentUserSubject.next(null);
    }
}
