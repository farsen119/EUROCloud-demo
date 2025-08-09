import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AgencyMasterComponent } from './components/agency-master/agency-master.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AgencyMasterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'EuroCloud ERP - Agency Master';
}
