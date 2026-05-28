import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Player, PlayerService } from '../../services/player/player';
import { NavbarComponent } from '../navbar/navbar';

@Component({
  selector: 'app-player',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './player.html',
  styleUrl: './player.css',
})
export class PlayerComponent implements OnInit {
  players: Player[] = [];

  selectedGender: 'male' | 'female' | null = null;
  currentPage = 1;
  searchTerm = '';
  loading = false;

  constructor(
    private playerService: PlayerService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // No cargamos jugadores automáticamente.
    // Primero mostramos la selección masculino/femenino.
  }

  selectGender(gender: 'male' | 'female'): void {
    this.selectedGender = gender;
    this.currentPage = 1;
    this.searchTerm = '';
    this.players = [];

    if (gender === 'male') {
      this.loadPlayers();
    }

    if (gender === 'female') {
      this.loadFemalePlayers();
    }
  }

  backToGenderSelection(): void {
    this.selectedGender = null;
    this.players = [];
    this.searchTerm = '';
    this.currentPage = 1;
  }

  loadPlayers(): void {
    this.loading = true;

    this.playerService.getPlayers(this.currentPage, 10).subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  loadFemalePlayers(): void {
    this.loading = true;

    this.playerService.getFemalePlayers(this.currentPage, 10).subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  searchPlayers(): void {
    if (!this.selectedGender) {
      return;
    }

    if (!this.searchTerm.trim()) {
      this.currentPage = 1;

      if (this.selectedGender === 'male') {
        this.loadPlayers();
      }

      if (this.selectedGender === 'female') {
        this.loadFemalePlayers();
      }

      return;
    }

    if (this.selectedGender === 'female') {
      // Por ahora el backend femenino tiene listado.
      // Luego podemos agregar búsqueda femenina real.
      return;
    }

    this.loading = true;

    this.playerService.searchPlayers(this.searchTerm).subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.currentPage = 1;

    if (this.selectedGender === 'male') {
      this.loadPlayers();
    }

    if (this.selectedGender === 'female') {
      this.loadFemalePlayers();
    }
  }

  viewPlayer(id: number): void {
  console.log('Click en tarjeta:', id, this.selectedGender);

  if (this.selectedGender === 'male') {
    this.router.navigate(['/players', id]);
    return;
  }

  if (this.selectedGender === 'female') {
    this.router.navigate(['/players/female', id]);
    return;
  }
}

  nextPage(): void {
    if (!this.selectedGender) {
      return;
    }

    this.currentPage++;

    if (this.selectedGender === 'male') {
      this.loadPlayers();
    }

    if (this.selectedGender === 'female') {
      this.loadFemalePlayers();
    }
  }

  previousPage(): void {
    if (!this.selectedGender) {
      return;
    }

    if (this.currentPage > 1) {
      this.currentPage--;

      if (this.selectedGender === 'male') {
        this.loadPlayers();
      }

      if (this.selectedGender === 'female') {
        this.loadFemalePlayers();
      }
    }
  }
}