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

  updatePlayer(id: number, player: UpdatePlayer): Observable<Player> {
    return this.http.patch<Player>(`${this.baseUrl}/${id}`, player);
  }

  updateFemalePlayer(id: number, player: UpdatePlayer): Observable<Player> {
    return this.http.patch<Player>(`${this.baseUrl}/female/${id}`, player);
  }

  searchPlayers(name: string): Observable<Player[]> {
    return this.http.get<Player[]>(
      `${this.baseUrl}/search/by-name?name=${name}`,
    );
  }
}