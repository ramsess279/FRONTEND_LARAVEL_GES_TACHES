import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegisterForm } from '../../../app/components/auth/register-form';

@Component({
  selector: 'app-register',
  imports: [CommonModule, RegisterForm],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

}