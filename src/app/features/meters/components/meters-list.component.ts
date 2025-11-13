import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MeterService } from '../../../services/meter.service';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: "app-meters-list",
  imports: [
    MatListModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ],
  template: `
    @if (meterService.meters().length === 0 && meterService.loading()) {
      <div class="loading">
        <mat-spinner diameter="40"></mat-spinner>
        <p>Loading meters...</p>
      </div>
    } @else {
      <div class="list-container">
        <mat-form-field class="search-field">
          <mat-label>Search by meter name</mat-label>
          <input matInput
                 [(ngModel)]="searchText"
                 (ngModelChange)="onSearchChange()"
                 placeholder="Type to filter...">
          @if (searchText) {
            <button matSuffix mat-icon-button (click)="clearSearch()">
              <mat-icon>close</mat-icon>
            </button>
          }
        </mat-form-field>
        <mat-nav-list class="meters-list">
          @for (m of meterService.meters(); track m.meterId) {
            <mat-list-item
               (click)="meterService.selectMeter(m.meterId)"
               [class.selected]="meterService.selectedMeter()?.meterId === m.meterId">
              <mat-icon matListItemIcon>speed</mat-icon>
              <div matListItemTitle>{{ m.meterInfo }}</div>
              <div matListItemLine>{{ m.meterCode }}</div>
            </mat-list-item>
          }
        </mat-nav-list>

        <mat-paginator
          [length]="meterService.pagination().totalItems"
          [pageSize]="meterService.pagination().pageSize"
          [pageIndex]="meterService.pagination().pageNumber - 1"
          [pageSizeOptions]="[25, 50, 100, 250]"
          [showFirstLastButtons]="true"
          (page)="onPageChange($event)"
          aria-label="Select page">
        </mat-paginator>
      </div>
    }
  `,
  styles: [`
    .list-container {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .search-field {
      width: 100%;
      padding: 0 16px;
      margin-bottom: 8px;
    }

    .meters-list {
      flex: 1;
      overflow-y: auto;
      max-height: calc(100vh - 350px);
    }

    mat-list-item.selected {
      background-color: rgba(63, 81, 181, 0.08);
    }

    mat-list-item:hover {
      background-color: rgba(0, 0, 0, 0.04);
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
      color: black
    }

    mat-paginator {
      border-top: 1px solid black;
    }
  `]
})
export class MetersListComponent {
  meterService = inject(MeterService);
  searchText = '';
  private searchTimeout: any;

  onPageChange(event: PageEvent):void {
    if (event.pageSize !== this.meterService.pagination().pageSize) {
      this.meterService.changePageSize(event.pageSize);
    } else {
      this.meterService.goToPage(event.pageIndex + 1);
    }
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.meterService.setFilter(this.searchText);
    }, 500);
  }

  clearSearch(): void {
    this.searchText = '';
    this.meterService.setFilter('');
  }
}
