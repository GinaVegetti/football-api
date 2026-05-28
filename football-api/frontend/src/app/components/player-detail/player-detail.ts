import {
  AfterViewChecked,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  CategoryScale,
  Chart,
  ChartConfiguration,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';

import {
  Player,
  PlayerService,
  PlayerTimeline,
} from '../../services/player/player';
import { NavbarComponent } from '../navbar/navbar';

Chart.register(
  RadarController,
  LineController,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
);

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './player-detail.html',
  styleUrl: './player-detail.css',
})
export class PlayerDetailComponent
  implements OnInit, AfterViewChecked, OnDestroy
{
  @ViewChild('skillsChart') skillsChart?: ElementRef<HTMLCanvasElement>;
  @ViewChild('timelineChart') timelineChart?: ElementRef<HTMLCanvasElement>;

  player?: Player;
  isFemalePlayer = false;

  selectedTimelineSkill = 'overall';
  timeline?: PlayerTimeline;
  timelineError = '';
  loadingTimeline = false;

  private radarChart?: Chart;
  private lineChart?: Chart;
  private radarRendered = false;
  private timelineRendered = false;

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
          this.radarRendered = false;
          this.loadTimeline();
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
        this.radarRendered = false;
        this.loadTimeline();
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  ngAfterViewChecked(): void {
    if (this.player && this.skillsChart && !this.radarRendered) {
      this.renderSkillsChart();
      this.radarRendered = true;
    }

    if (this.timeline && this.timelineChart && !this.timelineRendered) {
      this.renderTimelineChart();
      this.timelineRendered = true;
    }
  }

  ngOnDestroy(): void {
    this.radarChart?.destroy();
    this.lineChart?.destroy();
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

  loadTimeline(): void {
    if (!this.player) {
      return;
    }

    this.loadingTimeline = true;
    this.timelineError = '';
    this.timelineRendered = false;
    this.lineChart?.destroy();

    const request$ = this.isFemalePlayer
      ? this.playerService.getFemalePlayerTimeline(
          this.player.id,
          this.selectedTimelineSkill,
        )
      : this.playerService.getPlayerTimeline(
          this.player.id,
          this.selectedTimelineSkill,
        );

    request$.subscribe({
      next: (timeline) => {
        this.timeline = timeline;
        this.loadingTimeline = false;
        this.timelineRendered = false;

        if (timeline.timeline.length === 0) {
          this.timelineError = 'No hay datos históricos para esta habilidad.';
        }
      },
      error: (err) => {
        console.error(err);
        this.timeline = undefined;
        this.timelineError = 'No se pudo cargar la evolución histórica.';
        this.loadingTimeline = false;
      },
    });
  }

  getSkillLabel(skill: string): string {
    const labels: Record<string, string> = {
      overall: 'Rating',
      pace: 'Velocidad',
      shooting: 'Tiro',
      dribbling: 'Regate',
      passing: 'Pase',
    };

    return labels[skill] ?? skill;
  }

  private renderSkillsChart(): void {
    if (!this.player || !this.skillsChart) {
      return;
    }

    this.radarChart?.destroy();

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

    this.radarChart = new Chart(this.skillsChart.nativeElement, config);
  }

  private renderTimelineChart(): void {
    if (!this.timeline || !this.timelineChart) {
      return;
    }

    this.lineChart?.destroy();

    const labels = this.timeline.timeline.map((item) => item.fifaVersion);
    const values = this.timeline.timeline.map((item) => item.value);

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: this.getSkillLabel(this.timeline.skill),
            data: values,
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34, 197, 94, 0.18)',
            pointBackgroundColor: '#22c55e',
            pointBorderColor: '#ffffff',
            pointRadius: 5,
            borderWidth: 3,
            tension: 0.35,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: {
              color: '#cbd5e1',
            },
            grid: {
              color: '#1e293b',
            },
          },
          y: {
            min: 0,
            max: 100,
            ticks: {
              color: '#cbd5e1',
            },
            grid: {
              color: '#334155',
            },
          },
        },
        plugins: {
          legend: {
            labels: {
              color: '#ffffff',
            },
          },
          tooltip: {
            enabled: true,
          },
        },
      },
    };

    this.lineChart = new Chart(this.timelineChart.nativeElement, config);
  }
}