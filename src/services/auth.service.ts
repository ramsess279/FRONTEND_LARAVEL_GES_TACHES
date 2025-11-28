import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { User } from '../types';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  public user$ = this.userSubject.asObservable();
  public token$ = this.tokenSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {
    this.loadStoredAuth();
  }

  private loadStoredAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token) {
      this.tokenSubject.next(token);
    }

    if (user) {
      try {
        this.userSubject.next(JSON.parse(user));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('user');
      }
    }
  }

  get user(): User | null {
    return this.userSubject.value;
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  async login(email: string, password: string): Promise<void> {
    try {
      const response = await this.apiService.login(email, password).toPromise();

      if (response) {
        this.userSubject.next(response.user);
        this.tokenSubject.next(response.token);

        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));

        this.router.navigate(['/dashboard']);
      }
    } catch (error) {
      throw error;
    }
  }

  async register(name: string, email: string, password: string, password_confirmation: string): Promise<void> {
    try {
      const response = await this.apiService.register(name, email, password, password_confirmation).toPromise();

      if (response) {
        this.userSubject.next(response.user);
        // For register, we might not get a token, so redirect to login
        this.router.navigate(['/login']);
      }
    } catch (error) {
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.apiService.logout().toPromise();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
      this.router.navigate(['/login']);
    }
  }

  private clearAuth() {
    this.userSubject.next(null);
    this.tokenSubject.next(null);

    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  async refreshUser(): Promise<void> {
    if (!this.token) return;

    try {
      const user = await this.apiService.getUser().toPromise();
      if (user) {
        this.userSubject.next(user);
        localStorage.setItem('user', JSON.stringify(user));
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
      this.clearAuth();
    }
  }
}