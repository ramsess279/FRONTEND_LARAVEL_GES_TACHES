import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, Task, Category, PaginatedResponse, TaskFilters } from '../types';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {
    this.setupInterceptors();
  }

  private setupInterceptors() {
    // In Angular, interceptors are separate, but for simplicity, we'll add token manually
  }

  private getHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    };
  }

  // Auth API
  login(email: string, password: string): Observable<{ user: User; token: string }> {
    return this.http.post<{ user: User; token: string }>(`${this.apiUrl}/login`, { email, password });
  }

  register(name: string, email: string, password: string, password_confirmation: string): Observable<{ user: User }> {
    return this.http.post<{ user: User }>(`${this.apiUrl}/register`, { name, email, password, password_confirmation });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}, { headers: this.getHeaders() });
  }

  getUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user`, { headers: this.getHeaders() });
  }

  updateUser(data: Partial<Pick<User, 'name' | 'email'>>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/user`, data, { headers: this.getHeaders() });
  }

  // Tasks API
  getTasks(filters: TaskFilters = {}): Observable<PaginatedResponse<Task>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<PaginatedResponse<Task>>(`${this.apiUrl}/tasks`, {
      headers: this.getHeaders(),
      params
    });
  }

  getTask(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.apiUrl}/tasks/${id}`, { headers: this.getHeaders() });
  }

  createTask(data: FormData): Observable<Task> {
    return this.http.post<Task>(`${this.apiUrl}/tasks`, data, {
      headers: { 'Authorization': this.getHeaders()['Authorization'] }
    });
  }

  updateTask(id: number, data: FormData | Partial<Task>): Observable<Task> {
    const headers = data instanceof FormData
      ? { 'Authorization': this.getHeaders()['Authorization'] }
      : this.getHeaders();

    return this.http.put<Task>(`${this.apiUrl}/tasks/${id}`, data, { headers });
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/tasks/${id}`, { headers: this.getHeaders() });
  }

  // Categories API
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`, { headers: this.getHeaders() });
  }

  getCategory(id: number): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/categories/${id}`, { headers: this.getHeaders() });
  }

  createCategory(data: { name: string }): Observable<Category> {
    return this.http.post<Category>(`${this.apiUrl}/categories`, data, { headers: this.getHeaders() });
  }

  updateCategory(id: number, data: { name: string }): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/categories/${id}`, data, { headers: this.getHeaders() });
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/categories/${id}`, { headers: this.getHeaders() });
  }
}