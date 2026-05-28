import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  Player,
  PlayerFilters,
  PlayerService,
} from '../../services/player/player';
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
  loading = false;
  downloadingCsv = false;

  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  clubFilter = '';
  positionFilter = '';
  nationalityFilter = '';

  minSpeed?: number;
  minShooting?: number;
  minDribbling?: number;
  minPassing?: number;

  constructor(
    private playerService: PlayerService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Primero mostramos la selección masculino/femenino.
  }

  selectGender(gender: 'male' | 'female'): void {
    this.selectedGender = gender;
    this.currentPage = 1;
    this.clearFilterFields();
    this.clearMessages();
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
    this.currentPage = 1;
    this.clearFilterFields();
    this.clearMessages();
  }

  goToCreatePlayer(): void {
    this.router.navigate(['/players/create']);
  }

  loadPlayers(): void {
    this.loading = true;
    this.clearMessages();

    this.playerService.getPlayers(this.currentPage, 10).subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.players = [];
        this.errorMessage = 'No se pudieron cargar los jugadores masculinos.';
        this.loading = false;
      },
    });
  }

  loadFemalePlayers(): void {
    this.loading = true;
    this.clearMessages();

    this.playerService.getFemalePlayers(this.currentPage, 10).subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.players = [];
        this.errorMessage = 'No se pudieron cargar las jugadoras femeninas.';
        this.loading = false;
      },
    });
  }

  searchPlayers(): void {
    if (!this.selectedGender) {
      return;
    }

    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    if (!this.selectedGender) {
      return;
    }

    this.loading = true;
    this.clearMessages();

    const filters = this.getCurrentFilters(10);

    const request$ =
      this.selectedGender === 'female'
        ? this.playerService.filterFemalePlayers(filters)
        : this.playerService.filterPlayers(filters);

    request$.subscribe({
      next: (players) => {
        this.players = players;
        this.loading = false;

        if (players.length === 0) {
          this.successMessage = '';
        }
      },
      error: (err) => {
        console.error(err);
        this.players = [];
        this.errorMessage = 'No se pudo aplicar el filtro seleccionado.';
        this.loading = false;
      },
    });
  }

  downloadCsv(): void {
    if (!this.selectedGender) {
      return;
    }

    this.clearMessages();
    this.downloadingCsv = true;

    const filters = this.getCurrentFilters(10000);

    const request$ =
      this.selectedGender === 'female'
        ? this.playerService.downloadFemalePlayersCsv(filters)
        : this.playerService.downloadPlayersCsv(filters);

    request$.subscribe({
      next: (blob) => {
        const filename =
          this.selectedGender === 'female'
            ? 'female-players-filtered.csv'
            : 'players-filtered.csv';

        this.saveBlob(blob, filename);

        this.successMessage = 'CSV descargado correctamente.';
        this.downloadingCsv = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'No se pudo descargar el archivo CSV.';
        this.downloadingCsv = false;
      },
    });
  }

  clearSearch(): void {
    this.currentPage = 1;
    this.clearFilterFields();
    this.clearMessages();

    if (this.selectedGender === 'male') {
      this.loadPlayers();
    }

    if (this.selectedGender === 'female') {
      this.loadFemalePlayers();
    }
  }

  clearFilterFields(): void {
    this.searchTerm = '';
    this.clubFilter = '';
    this.positionFilter = '';
    this.nationalityFilter = '';
    this.minSpeed = undefined;
    this.minShooting = undefined;
    this.minDribbling = undefined;
    this.minPassing = undefined;
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  viewPlayer(id: number): void {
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
    this.applyFilters();
  }

  previousPage(): void {
    if (!this.selectedGender) {
      return;
    }

    if (this.currentPage > 1) {
      this.currentPage--;
      this.applyFilters();
    }
  }

  private getCurrentFilters(limit: number): PlayerFilters {
    return {
      page: this.currentPage,
      limit,
      name: this.searchTerm.trim() || undefined,
      club: this.clubFilter.trim() || undefined,
      position: this.positionFilter.trim() || undefined,
      nationality: this.nationalityFilter.trim() || undefined,
      minSpeed: this.minSpeed || undefined,
      minShooting: this.minShooting || undefined,
      minDribbling: this.minDribbling || undefined,
      minPassing: this.minPassing || undefined,
    };
  }

  private saveBlob(blob: Blob, filename: string): void {
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = downloadUrl;
    link.download = filename;
    link.click();

    window.URL.revokeObjectURL(downloadUrl);
  }
}