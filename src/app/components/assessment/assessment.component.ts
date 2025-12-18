import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssessmentService } from '../../services/assessment.service';
import { Participant } from '../../models/participant.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-assessment',
  templateUrl: './assessment.component.html',
  styleUrls: ['./assessment.component.scss'],
  standalone: false,
})
export class AssessmentComponent implements OnInit {
  title = 'Kubernetes Knowledge Assessment';
  assessmentForm!: FormGroup;
  showResult = false;
  finalScore = 0;
  leaderboard: Participant[] = [];
  questions: any = [];

  private readonly correctAnswers: Record<string, string> = {
    q1: 'Pod',
    q2: 'Service',
    q3: 'Deployment',
    q4: 'etcd',
    q5: 'Rolling Update',
    q6: 'ConfigMap',
    q7: 'Kubelet',
    q8: 'Ingress',
    q9: 'PersistentVolumeClaim',
    q10: 'Label',
  };

  constructor(
    private fb: FormBuilder,
    private service: AssessmentService,
    private router: Router
  ) {
    // create an empty FormGroup immediately so template bindings don't error
    this.assessmentForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.service.getQuestions().subscribe((data: any) => {
      this.questions = data;
      this.buildForm();
    });
    // this.questions = [
    //   {
    //     id: 1,
    //     question: 'What is the smallest deployable unit in Kubernetes?',
    //     options: ['Pod', 'Node', 'Cluster', 'Container'],
    //   },
    //   {
    //     id: 2,
    //     question:
    //       'Which Kubernetes object is used to expose an application running on a set of Pods?',
    //     options: ['Ingress', 'Service', 'Deployment', 'ConfigMap'],
    //   },
    //   // {
    //   //   id: 3,
    //   //   question:
    //   //     'Which controller is responsible for maintaining a set of identical Pods?',
    //   //   options: ['StatefulSet', 'DaemonSet', 'Deployment', 'ReplicaSet'],
    //   // },
    //   // {
    //   //   id: 4,
    //   //   question:
    //   //     'What component stores the cluster state and configuration data in Kubernetes?',
    //   //   options: ['etcd', 'Kubelet', 'Kube-Proxy', 'API Server'],
    //   // },
    //   // {
    //   //   id: 5,
    //   //   question:
    //   //     'Which update strategy allows zero downtime deployments in Kubernetes?',
    //   //   options: ['Recreate', 'Rolling Update', 'Blue-Green', 'Canary'],
    //   // },
    //   // {
    //   //   id: 6,
    //   //   question: 'Which Kubernetes object is used to manage configuration data?',
    //   //   options: ['Secret', 'Config     Map', 'Volume', 'Namespace'],
    //   // },
    //   // {
    //   //   id: 7,
    //   //   question:
    //   //     'Which component runs on each node and ensures containers are running in a Pod?',
    //   //   options: ['Kube-Proxy', 'Kubelet', 'Scheduler', 'Controller Manager'],
    //   // },
    //   // {
    //   //   id: 8,
    //   //   question:
    //   //     'Which Kubernetes resource manages external access to services in a cluster?',
    //   //   options: ['Service', 'Ingress', 'Endpoint', 'NetworkPolicy'],
    //   // },
    //   // {
    //   //   id: 9,
    //   //   question:
    //   //     'Which object is used to request storage resources in Kubernetes?',
    //   //   options: [
    //   //     'PersistentVolume',
    //   //     'StorageClass',
    //   //     'PersistentVolumeClaim',
    //   //     'Volume',
    //   //   ],
    //   // },
    //   // {
    //   //   id: 10,
    //   //   question:
    //   //     'What is used to organize and select Kubernetes objects based on key-value pairs?',
    //   //   options: ['Annotation', 'Label', 'Selector', 'Namespace'],
    //   // },
    // ];
    // this.buildForm();
  }

  private buildForm(): void {
    const controls: { [key: string]: any } = {
      userName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      contact: ['', [Validators.required]],
      profession: ['', [Validators.required]],
      company: ['', [Validators.required]],
    };

    // dynamically add question controls based on this.questions
    if (this.questions && Array.isArray(this.questions)) {
      for (const q of this.questions) {
        controls[`q${q.id}`] = ['', [Validators.required]];
      }
    }

    this.assessmentForm = this.fb.group(controls);
  }

  onSubmitAssessment(): void {
    if (this.assessmentForm.invalid) {
      this.assessmentForm.markAllAsTouched();
      const invalidControls: { name: string; errors: any; value: any }[] = [];
      Object.keys(this.assessmentForm.controls).forEach((key) => {
        const control = this.assessmentForm.get(key);
        if (control && control.invalid) {
          invalidControls.push({ name: key, errors: control.errors, value: control.value });
        }
      });
      console.error('Form invalid on submit. Invalid controls:', invalidControls);
      // quick user feedback in dev
      alert('Form is invalid. Check console for which controls failed validation.');
      return;
    }

    const value = this.assessmentForm.value;
    let score = 0;
    if (this.questions && Array.isArray(this.questions)) {
      for (const q of this.questions) {
        const key = `q${q.id}`;
        if (value[key] === this.correctAnswers[key]) {
          score++;
        }
      }
    }

    this.finalScore = score;
    const { contact, profession, company, email, userName, ...rest } = value;

    const payload: Participant = { userName, contact, profession, company, email, score };

    this.service.submitAssessment(payload).subscribe((response) => {
      const totalMarks = this.questions ? this.questions.length : 0;
      // persist the last-submitted person's details (email + totalMarks) in the service so it can be recovered later
      this.service.setLastAssessmentPersonDetail(payload.email ? payload.email : null, score);

      // navigate without putting the email in the URL by using router state
      this.router.navigate(['/leaderboard'], { state: { email: payload.email, totalMarks } });
    });
  }
}
