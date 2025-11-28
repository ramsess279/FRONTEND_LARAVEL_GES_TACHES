import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css'
})
export class LoginForm {
  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  translateErrorMessage(message: string): string {
    const translations: { [key: string]: string } = {
      'Invalid credentials': 'Identifiants invalides',
      'The email field is required.': 'L\'email est obligatoire.',
      'The password field is required.': 'Le mot de passe est obligatoire.',
    };
    return translations[message] || message;
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.error = '';

    try {
      console.log('LoginForm: attempting login');
      const { email, password } = this.loginForm.value;
      await this.authService.login(email, password);
      console.log('LoginForm: login successful, expecting redirect');
    } catch (err: any) {
      console.error('LoginForm: login failed', err);
      const errorMessage = err.error?.message || 'Erreur de connexion';
      this.error = this.translateErrorMessage(errorMessage);
    } finally {
      this.isLoading = false;
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}