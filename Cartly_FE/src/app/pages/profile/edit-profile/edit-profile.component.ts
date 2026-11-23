
import {
  Component,
  inject,
  OnInit
} from '@angular/core';

import { Router, RouterLink } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './edit-profile.component.html'
})
// Load the current profile into a reactive form, validate editable fields, and save through /users/me.
export class EditProfileComponent implements OnInit {

  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);

  isLoading = true;
  isSaving = false;
  errorMessage = '';

  profileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [
      Validators.required,
      Validators.email
    ]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^\+?[0-9]{10,15}$/)
    ]],
    address: ['', [Validators.required]],
    birthDate: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getMyProfile().subscribe({
      next: (user) => {
        this.profileForm.patchValue({
          name: user.name,
          email: user.email,
          phone: user.phone,
          address: user.address,
          birthDate: user.birthDate
        });

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load profile:', error);
        this.errorMessage = 'Unable to load your profile.';
        this.isLoading = false;
      }
    });
  }

  // Mark invalid fields as touched for feedback; submit valid values once and return to the profile on success.
  onSubmit(): void {
    if (this.isSaving || this.isLoading) return;

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    const request = this.profileForm.getRawValue();

    this.userService.updateMyProfile(request).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/profile']);
      },
      error: (error) => {
        console.error('Failed to update profile:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to update your profile.';

        this.isSaving = false;
      }
    });
  }
}
