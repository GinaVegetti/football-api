import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { Player, PlayerService } from '../../services/player/player';
import { NavbarComponent } from '../navbar/navbar';

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './player-detail.html',
  styleUrl: './player-detail.css',
})
export class PlayerDetailComponent implements OnInit {
  player?: Player;
  isFemalePlayer = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private playerService: PlayerService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.isFemalePlayer = this.router.url.includes('/players/female');

    if (this.isFemalePlayer) {
      this.playerService.getFemalePlayer(id).subscribe({
        next: (player) => {
          this.player = player;
        },
        error: (err) => {
          console.error(err);
        },
      });

      return;
    }

    this.playerService.getPlayer(id).subscribe({
      next: (player) => {
        this.player = player;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/players']);
  }

  editPlayer(): void {
    if (!this.player) {
      return;
    }

    if (this.isFemalePlayer) {
      this.router.navigate(['/players/female', this.player.id, 'edit']);
      return;
    }

    this.router.navigate(['/players', this.player.id, 'edit']);
  }
}