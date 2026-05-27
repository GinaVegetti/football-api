import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Player, PlayerService } from '../../services/player/player';
import { Router } from '@angular/router';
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
  currentPage = 1;
  searchTerm = '';

  constructor(
    private playerService: PlayerService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadPlayers();
  }

  loadPlayers(): void {
    this.playerService.getPlayers(this.currentPage, 10).subscribe({
      next: (players) => {
        this.players = players;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  searchPlayers(): void {
    if (!this.searchTerm.trim()) {
      this.currentPage = 1;
      this.loadPlayers();
      return;
    }

    this.playerService.searchPlayers(this.searchTerm).subscribe({
      next: (players) => {
        this.players = players;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.currentPage = 1;
    this.loadPlayers();
  }

  viewPlayer(id: number): void {
    this.router.navigate(['/players', id]);
  }

  nextPage(): void {
    this.currentPage++;
    this.loadPlayers();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadPlayers();
    }
  }
}