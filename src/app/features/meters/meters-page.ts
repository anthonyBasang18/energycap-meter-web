import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MeterService } from '../../services/meter.service';
import { MetersListComponent } from './components/meters-list.component';
import { MeterDetailComponent } from './components/meter-detail.component';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-meters-page',
  imports: [MatCardModule, MetersListComponent, MeterDetailComponent],
  templateUrl: './meters-page.html',
  styleUrl: './meters-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MetersPageComponent {
  readonly meterService = inject(MeterService);
  constructor() { this.meterService.getAllMeters(); }
}
