import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './edit-profile.component.html',
  styleUrl: './edit-profile.component.css'
})
export class EditProfileComponent {
  private fb = new FormBuilder();

  // Temporary data until we connect UserService
  user = {
    name: 'Sample Customer',
    email: 'customer@example.com',
    phone: '081200000000',
    address: 'Jalan Contoh No. 1 Bandung',
    birthDate: '2002-05-15'
  };

  profileForm = this.fb.nonNullable.group({
    name: [
      this.user.name,
      [Validators.required]
    ],
    email: [
      this.user.email,
      [Validators.required, Validators.email]
    ],
    phone: [
      this.user.phone,
      [
        Validators.required,
        Validators.pattern(/^\+?[0-9]{10,15}$/)
      ]
    ],
    address: [
      this.user.address,
      [Validators.required]
    ],
    birthDate: [
      this.user.birthDate,
      [Validators.required]
    ]
  });

  onSubmit(): void {

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const updatedUser = this.profileForm.getRawValue();

    // Replace with UserService.updateProfile() later
    console.log('Updated profile:', updatedUser);

  }
}
