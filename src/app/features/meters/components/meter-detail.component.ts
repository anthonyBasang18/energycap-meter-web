import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MeterService } from '../../../services/meter.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: "app-meter-detail",
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatProgressSpinnerModule],
  template: `
    @if (meterService.selectedMeter(); as meter) {
      <form [formGroup]="form" (ngSubmit)="save()" class="form">
        <h2 class="title">{{ meter.meterInfo }}</h2>

        <mat-form-field appearance="outline">
          <mat-label>Meter Info</mat-label>
          <input matInput formControlName="meterInfo" required />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Meter Code</mat-label>
          <input matInput formControlName="meterCode" required />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Description</mat-label>
          <textarea matInput rows="3" formControlName="meterDescription"></textarea>
        </mat-form-field>

        <mat-slide-toggle color="primary" formControlName="active">
          Active
        </mat-slide-toggle>

        <div class="actions">
          <button mat-raised-button color="primary" type="submit"
                  [disabled]="form.invalid || meterService.saving()">
            @if (meterService.saving()) {
              <mat-spinner diameter="20"></mat-spinner>
              Saving...
            } @else {
              Save Changes
            }
          </button>
        </div>
      </form>
    } @else if (meterService.loading()) {
      <div class="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Loading meter details...</p>
      </div>
    }
  `,
  styles: [`
    .form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 500px;
    }

    .title {
      margin: 0 0 16px 0;
      font-size: 1.5rem;
      font-weight: 500;
    }

    .actions {
      margin-top: 8px;
    }

    .actions button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
      gap: 16px;
    }

    .loading p {
      margin: 0;
      color: rgba(0, 0, 0, 0.6);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeterDetailComponent {
  meterService = inject(MeterService);
  private fb = inject(FormBuilder);
  private snackbar = inject(MatSnackBar);

  form = this.fb.nonNullable.group({
    meterInfo: ['', [Validators.required]],
    meterCode: ['', [Validators.required]],
    meterDescription: [''],
    active: false,
  });

  constructor() {
    effect(() => {
      const m = this.meterService.selectedMeter();
      if (m) {
        this.form.patchValue({
          meterInfo: m.meterInfo ?? '',
          meterCode: m.meterCode ?? '',
          meterDescription: m.meterDescription ?? '',
          active: !!m.active,
        }, { emitEvent: false });
      }
    });
  }

  save(): void {
    const current = this.meterService.selectedMeter();
    if (!current) return;

    const changes = this.form.getRawValue();
    // const payload = { ...changes, meterId: current.meterId };
    const payload = { ...current, ...changes };
    this.meterService.updateMeter(payload).subscribe({
      next: (saved) => {
        this.meterService.selectedMeter.set(saved);
        this.snackbar.open('Meter saved successfully', 'Close', { duration: 3000 });
      }
    });
  }
}
