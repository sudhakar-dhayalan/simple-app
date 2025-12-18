import { Component, OnInit } from '@angular/core';
import { Participant } from '../../models/participant.model';
import { Router } from '@angular/router';
import { AssessmentService } from '../../services/assessment.service';
@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.component.html',
  styleUrls: ['./leaderboard.component.scss'],
  standalone: false,
})
export class LeaderboardComponent implements OnInit {
  entries: Participant[] = [];
  email: string | null = null;
  totalMarks: number = 0;

  constructor(
    private assessmentService: AssessmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Try to read email from navigation state (not visible in URL)
    const nav = this.router.getCurrentNavigation();
    const stateEmail = nav?.extras?.state?.['email'] || (history && (history.state as any)?.email);
    const totalMarks = nav?.extras?.state?.['totalMarks'] || (history && (history.state as any)?.totalMarks);

    if (stateEmail) {
      this.email = stateEmail as string;
      this.loadLeaderboard(this.email);
      return;
    }

    // Final fallback: try shared state in the service (also persisted to localStorage)
    const svcDetail = this.assessmentService.getLastAssessmentPersonDetailValue();
    if (svcDetail && svcDetail.email) {
      this.email = svcDetail.email;
      this.totalMarks = svcDetail.totalMarks ?? 0;
      this.loadLeaderboard(this.email);
      return;
    }

    // As an extra measure, subscribe to changes in case the service is set later
    this.assessmentService.getLastAssessmentPersonDetail$().subscribe((detail) => {
      if (detail && detail.email) {
        this.email = detail.email;
        this.totalMarks = detail.totalMarks ?? 0;
        this.loadLeaderboard(this.email);
      }
    });
  }

  private loadLeaderboard(email: string | null): void {
    if (!email) {
      this.entries = [];
      return;
    }
    this.assessmentService.getLeaderboard(email).subscribe((entries) => {
      this.entries = entries || [];
    });
  }

  public getAllLeaderboardResults(): void {
    this.assessmentService.getAllLeaderboardResults().subscribe((entries) => {
      this.entries = entries || [];
    });
  }
}
