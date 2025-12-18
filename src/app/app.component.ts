import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent {
  /** Application title shown in shells/headers if you want to display it */
  title = 'Kubernetes Knowledge Assessment';
}
