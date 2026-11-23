import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { minAge, passwordsMatch, strongPassword } from '../../auth/validators';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  errorMsg = '';
  successMsg = '';
  showPassword = false;
  showConfirm = false;

  // Memberikan validasi langsung pada formulir; backend tetap memeriksa aturan pendaftaran secara mandiri.
  form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.pattern(/^[\p{L}\s'.-]+$/u)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, strongPassword]],
      confirmPassword: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{10,15}$/)]],
      address: ['', [Validators.required, Validators.pattern(/^(\S+\s+){2,}\S+$/)]],
      birthDate: ['', [Validators.required, minAge(13)]],
    },
    { validators: passwordsMatch }
  );

  get f() { return this.form.controls; }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    // Konfirmasi password hanya digunakan untuk validasi tampilan dan tidak dikirim ke API pendaftaran.
    const { confirmPassword, ...payload } = this.form.getRawValue();

    this.auth.register(payload).subscribe({
      next: (res) => {
        this.successMsg = res.message;
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message ?? 'Unable to connect to the server.';
      },
    });
  }
}