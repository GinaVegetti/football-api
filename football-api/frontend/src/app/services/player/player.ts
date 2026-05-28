import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Player {
  id: number;
  name: string;
  club: string;
  position: string;
  nationality: string;
  rating: number;
  speed: number;
  shooting: number;
  dribbling: number;
  passing: number;
}

export interface CreatePlayer {
  name: string;
  club: string;
  position: string;
  nationality: string;
  rating: number;
  speed: number;
  shooting: number;
  dribbling: number;
  passing: number;
}

export interface UpdatePlayer {
  name?: string;
  club?: string;
  position?: string;
  nationality?: string;
  rating?: number;
  speed?: number;
  shooting?: number;
  dribbling?: number;
  passing?: number;
}

export interface PlayerFilters {
  page?: number;
  limit?: number;
  name?: string;
  club?: string;
  position?: string;
  nationality?: string;
  minSpeed?: number;
  minShooting?: number;
  minDribbling?: number;
  minPassing?: number;
}

export interface PlayerTimelineItem {
  fifaVersion: string;
  value: number;
}

export interface PlayerTimeline {
  playerId: number;
  playerName: string;
  skill: string;
  timeline: PlayerTimelineItem[];
}

@Injectable({
  providedIn: 'root',
})
export class PlayerService {
  private baseUrl = 'http://localhost:3000/api/players';

  constructor(private http: HttpClient) {}

  getPlayers(page = 1, limit = 10): Observable<Player[]> {
    return this.http.get<Player[]>(
      `${this.baseUrl}?page=${page}&limit=${limit}`,
    );
  }

  getFemalePlayers(page = 1, limit = 10): Observable<Player[]> {
    return this.http.get<Player[]>(
      `${this.baseUrl}/female?page=${page}&limit=${limit}`,
    );
  }

  getPlayer(id: number): Observable<Player> {
    return this.http.get<Player>(`${this.baseUrl}/${id}`);
  }

  getFemalePlayer(id: number): Observable<Player> {
    return this.http.get<Player>(`${this.baseUrl}/female/${id}`);
  }

  getPlayerTimeline(id: number, skill: string): Observable<PlayerTimeline> {
    return this.http.get<PlayerTimeline>(
      `${this.baseUrl}/${id}/timeline?skill=${skill}`,
    );
  }

  getFemalePlayerTimeline(
    id: number,
    skill: string,
  ): Observable<PlayerTimeline> {
    return this.http.get<PlayerTimeline>(
      `${this.baseUrl}/female/${id}/timeline?skill=${skill}`,
    );
  }

  createPlayer(player: CreatePlayer): Observable<Player> {
    return this.http.post<Player>(this.baseUrl, player);
  }

  createFemalePlayer(player: CreatePlayer): Observable<Player> {
    return this.http.post<Player>(`${this.baseUrl}/female`, player);
  }

  updatePlayer(id: number, player: UpdatePlayer): Observable<Player> {
    return this.http.patch<Player>(`${this.baseUrl}/${id}`, player);
  }

  updateFemalePlayer(id: number, player: UpdatePlayer): Observable<Player> {
    return this.http.patch<Player>(`${this.baseUrl}/female/${id}`, player);
  }

  filterPlayers(filters: PlayerFilters): Observable<Player[]> {
    const params = this.buildParams(filters);

    return this.http.get<Player[]>(
      `${this.baseUrl}/filter?${params.toString()}`,
    );
  }

  filterFemalePlayers(filters: PlayerFilters): Observable<Player[]> {
    const params = this.buildParams(filters);

    return this.http.get<Player[]>(
      `${this.baseUrl}/female/filter?${params.toString()}`,
    );
  }

  downloadPlayersCsv(filters: PlayerFilters): Observable<Blob> {
    const params = this.buildParams(filters);

    return this.http.get(`${this.baseUrl}/export/csv?${params.toString()}`, {
      responseType: 'blob',
    });
  }

  downloadFemalePlayersCsv(filters: PlayerFilters): Observable<Blob> {
    const params = this.buildParams(filters);

    return this.http.get(
      `${this.baseUrl}/female/export/csv?${params.toString()}`,
      {
        responseType: 'blob',
      },
    );
  }

  searchPlayers(name: string): Observable<Player[]> {
    return this.http.get<Player[]>(
      `${this.baseUrl}/search/by-name?name=${name}`,
    );
  }

  private buildParams(filters: PlayerFilters): URLSearchParams {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });

    return params;
  }
}