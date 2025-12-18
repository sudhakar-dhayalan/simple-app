import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Participant } from '../models/participant.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AssessmentService {
  private base = environment.apiBaseUrl
    ? environment.apiBaseUrl + '/assessment'
    : '';

  // store last submitted person's details (email + totalMarks) in a BehaviorSubject and persist to localStorage
  private readonly LAST_PERSON_KEY = 'assessment:lastPersonDetail';
  private lastPersonSubject: BehaviorSubject<{ email: string; totalMarks: number } | null>;

  constructor(private http: HttpClient) {
    const raw = localStorage.getItem(this.LAST_PERSON_KEY);
    const initial = raw ? (JSON.parse(raw) as { email: string; totalMarks: number }) : null;
    this.lastPersonSubject = new BehaviorSubject<{ email: string; totalMarks: number } | null>(initial);
  }

  submitAssessment(payload: any): Observable<any> {
    return this.http.post(`${this.base}/submit-assessment`, payload);
  }
  getLeaderboard(email: String): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.base}/leaderboard/${email}`);
  }

  getAllLeaderboardResults(): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.base}/leaderboard`);
  }

  getQuestions(): Observable<any> {
    return this.http.get<any>(`${this.base}/questions`);
  }

  // Shared state helpers
  setLastAssessmentPersonDetail(email: string | null, totalMarks: number | null = null): void {
    if (email) {
      const value = { email, totalMarks: totalMarks ?? 0 };
      localStorage.setItem(this.LAST_PERSON_KEY, JSON.stringify(value));
      this.lastPersonSubject.next(value);
    } else {
      localStorage.removeItem(this.LAST_PERSON_KEY);
      this.lastPersonSubject.next(null);
    }
  }

  getLastAssessmentPersonDetailValue(): { email: string; totalMarks: number } | null {
    return this.lastPersonSubject.value;
  }

  getLastAssessmentPersonDetail$(): Observable<{ email: string; totalMarks: number } | null> {
    return this.lastPersonSubject.asObservable();
  }
}
