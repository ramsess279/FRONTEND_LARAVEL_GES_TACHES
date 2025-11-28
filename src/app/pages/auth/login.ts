import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginForm } from '../../../app/components/auth/login-form';

@Component({
  selector: 'app-login',
  imports: [CommonModule, LoginForm],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

}