import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { NavbarComponent } from '../navbar/navbar';
import { PlayerService } from '../../services/player/player';

@Component({
  selector: 'app-player-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './player-create.html',
  styleUrl: './player-create.css',
})
export class PlayerCreateComponent {
  form: FormGroup;
  saving = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private playerService: PlayerService,
  ) {
    this.form = this.fb.group({
      gender: ['female', [Validators.required]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      club: ['', [Validators.required]],
      position: ['', [Validators.required]],
      nationality: ['', [Validators.required]],
      rating: [88, [Validators.required, Validators.min(1), Validators.max(99)]],
      speed: [85, [Validators.required, Validators.min(0), Validators.max(99)]],
      shooting: [82, [Validators.required, Validators.min(0), Validators.max(99)]],
      dribbling: [90, [Validators.required, Validators.min(0), Validators.max(99)]],
      passing: [87, [Validators.required, Validators.min(0), Validators.max(99)]],
    });
  }

  createPlayer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const { gender, ...playerData } = this.form.value;

    const request$ =
      gender === 'female'
        ? this.playerService.createFemalePlayer(playerData)
        : this.playerService.createPlayer(playerData);

    request$.subscribe({
      next: (player) => {
        this.saving = false;

        if (gender === 'female') {
          this.router.navigate(['/players/female', player.id]);
          return;
        }

        this.router.navigate(['/players', player.id]);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'No se pudo crear el jugador. Revisá los datos ingresados.';
        this.saving = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/players']);
  }

  fillGinaExample(): void {
    this.form.patchValue({
      gender: 'female',
      name: 'Gina Vegetti',
      club: 'Santex Academy W',
      position: 'CAM',
      nationality: 'Argentina',
      rating: 88,
      speed: 85,
      shooting: 82,
      dribbling: 90,
      passing: 87,
    });
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }
}