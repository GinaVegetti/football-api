import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { NavbarComponent } from '../navbar/navbar';
import { PlayerService } from '../../services/player/player';

@Component({
  selector: 'app-player-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './player-edit.html',
  styleUrl: './player-edit.css',
})
export class PlayerEditComponent implements OnInit {
  playerId!: number;
  form!: FormGroup;
  loading = false;
  saving = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private playerService: PlayerService,
  ) {}

  ngOnInit(): void {
    this.playerId = Number(this.route.snapshot.paramMap.get('id'));

    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      club: ['', [Validators.required]],
      position: ['', [Validators.required]],
      nationality: ['', [Validators.required]],
      rating: [0, [Validators.required, Validators.min(1), Validators.max(99)]],
      speed: [0, [Validators.required, Validators.min(0), Validators.max(99)]],
      shooting: [0, [Validators.required, Validators.min(0), Validators.max(99)]],
      dribbling: [0, [Validators.required, Validators.min(0), Validators.max(99)]],
      passing: [0, [Validators.required, Validators.min(0), Validators.max(99)]],
    });

    this.loadPlayer();
  }

  loadPlayer(): void {
    this.loading = true;

    const isFemaleRoute = this.router.url.includes('/players/female');

    const request$ = isFemaleRoute
      ? this.playerService.getFemalePlayer(this.playerId)
      : this.playerService.getPlayer(this.playerId);

    request$.subscribe({
      next: (player) => {
        this.form.patchValue({
          name: player.name,
          club: player.club,
          position: player.position,
          nationality: player.nationality,
          rating: player.rating,
          speed: player.speed,
          shooting: player.shooting,
          dribbling: player.dribbling,
          passing: player.passing,
        });

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'No se pudo cargar el jugador.';
        this.loading = false;
      },
    });
  }

  savePlayer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;

    const isFemaleRoute = this.router.url.includes('/players/female');

    const request$ = isFemaleRoute
      ? this.playerService.updateFemalePlayer(this.playerId, this.form.value)
      : this.playerService.updatePlayer(this.playerId, this.form.value);

    request$.subscribe({
      next: () => {
        this.saving = false;

        if (isFemaleRoute) {
          this.router.navigate(['/players/female', this.playerId]);
          return;
        }

        this.router.navigate(['/players', this.playerId]);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'No se pudo guardar la edición.';
        this.saving = false;
      },
    });
  }

  goBack(): void {
    const isFemaleRoute = this.router.url.includes('/players/female');

    if (isFemaleRoute) {
      this.router.navigate(['/players/female', this.playerId]);
      return;
    }

    this.router.navigate(['/players', this.playerId]);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && control.touched;
  }
}