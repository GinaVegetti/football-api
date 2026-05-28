import {
  AfterViewChecked,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  Chart,
  ChartConfiguration,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';

import { Player, PlayerService } from '../../services/player/player';
import { NavbarComponent } from '../navbar/navbar';

Chart.register(
  RadarController,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './player-detail.html',
  styleUrl: './player-detail.css',
})
export class PlayerDetailComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('skillsChart') skillsChart?: ElementRef<HTMLCanvasElement>;

  player?: Player;
  isFemalePlayer = false;

  private chart?: Chart;
  private chartRendered = false;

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
          this.chartRendered = false;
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
        this.chartRendered = false;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  ngAfterViewChecked(): void {
    if (this.player && this.skillsChart && !this.chartRendered) {
      this.renderSkillsChart();
      this.chartRendered = true;
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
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

  private renderSkillsChart(): void {
    if (!this.player || !this.skillsChart) {
      return;
    }

    this.chart?.destroy();

    const config: ChartConfiguration<'radar'> = {
      type: 'radar',
      data: {
        labels: ['Velocidad', 'Tiro', 'Regate', 'Pase', 'Rating'],
        datasets: [
          {
            label: 'Skills',
            data: [
              this.player.speed,
              this.player.shooting,
              this.player.dribbling,
              this.player.passing,
              this.player.rating,
            ],
            fill: true,
            backgroundColor: 'rgba(34, 197, 94, 0.25)',
            borderColor: '#22c55e',
            pointBackgroundColor: '#22c55e',
            pointBorderColor: '#ffffff',
            pointHoverBackgroundColor: '#ffffff',
            pointHoverBorderColor: '#22c55e',
            borderWidth: 2,
            pointRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              color: '#cbd5e1',
              backdropColor: 'transparent',
            },
            grid: {
              color: '#334155',
            },
            angleLines: {
              color: '#334155',
            },
            pointLabels: {
              color: '#ffffff',
              font: {
                size: 13,
                weight: 'bold',
              },
            },
          },
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            enabled: true,
          },
        },
      },
    };

    this.chart = new Chart(this.skillsChart.nativeElement, config);
  }
}