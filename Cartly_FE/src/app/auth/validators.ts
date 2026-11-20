import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Password kuat: sama dengan aturan backend
export const strongPassword: ValidatorFn = (c: AbstractControl): ValidationErrors | null => {
  const v: string = c.value ?? '';
  if (!v) return null;
  const ok = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(v);
  return ok ? null : { strongPassword: true };
};

// Usia minimal N tahun
export const minAge = (min: number): ValidatorFn => (c: AbstractControl): ValidationErrors | null => {
  if (!c.value) return null;
  const birth = new Date(c.value);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age >= min ? null : { minAge: { required: min, actual: age } };
};

// Konfirmasi password harus sama (validator level FormGroup)
export const passwordsMatch: ValidatorFn = (g: AbstractControl): ValidationErrors | null => {
  const p = g.get('password')?.value;
  const c = g.get('confirmPassword')?.value;
  return p && c && p !== c ? { passwordsMismatch: true } : null;
};