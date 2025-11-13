import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Meter {
  meterId: number;
  meterCode: string;
  meterInfo: string;
  meterDescription?: string | null;
  active: boolean;
 [key: string]: any;
}

export interface PaginationInfo {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

@Injectable({ providedIn: 'root' })
export class MeterService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/meter`;

  readonly meters = signal<Meter[]>([]);
  selectedMeter = signal<Meter | null>(null);
  loading = signal(false);
  saving = signal(false);
  filterText = signal<string>('');
  readonly pagination = signal<PaginationInfo>({
    pageNumber: 1,
    pageSize: 10,
    totalPages: 1,
    totalItems: 0
  });

  loadMeters(pageNumber: number = 1, pageSize: number = 10): void {
    this.loading.set(true);

    const params: any = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString()
    };

    const filter = this.filterText();
    if (filter) {
      console.log("Meter Service, Checking filter: " + filter)
      params.filter = `meterInfo like '${filter}'`;

    }

     console.log("Meter Service, Checking params: " + JSON.stringify(params))

    this.http.get<Meter[]>(this.baseUrl, {
      params,
      observe: 'response'
    })
    .pipe(finalize(() => this.loading.set(false)))
    .subscribe({
      next: (res) => {
        const items = res.body ?? [];
        const h = res.headers;

        this.meters.set(items);
        this.pagination.set({
          pageNumber: Number(h.get('PageNumber') ?? pageNumber),
          pageSize: Number(h.get('PageSize') ?? pageSize),
          totalPages: Number(h.get('TotalPages') ?? 1),
          totalItems: Number(h.get('TotalNumberOfRecords') ?? items.length)
        });
      },
      error: (err) => {
        console.error('Failed to load meters:', err);
      },
    });
  }

  nextPage(): void {
    const current = this.pagination();
    if (current.pageNumber < current.totalPages) {
      this.loadMeters(current.pageNumber + 1, current.pageSize);
    }
  }

  previousPage(): void {
    const current = this.pagination();
    if (current.pageNumber > 1) {
      this.loadMeters(current.pageNumber - 1, current.pageSize);
    }
  }

  goToPage(pageNumber: number): void {
    const current = this.pagination();
    if (pageNumber >= 1 && pageNumber <= current.totalPages) {
      this.loadMeters(pageNumber, current.pageSize);
    }
  }

  changePageSize(pageSize: number): void {
    this.loadMeters(1, pageSize);
  }

  getAllMeters(): void {
    this.loadMeters();
  }

  setFilter(searchText: string): void {
    this.filterText.set(searchText);
    this.loadMeters(1);
  }

  getMeterById(id: number): Observable<Meter> {
    return this.http.get<Meter>(`${this.baseUrl}/${id}`)
      .pipe(
        tap(response => console.log('Meter Serivice, getMeterById response:', response))
      );
  }

  selectMeter(id: number): void {
    this.loading.set(true);
    this.getMeterById(id)
      .pipe(finalize(()=> this.loading.set(false)))
      .subscribe({
        next: (meter)=> this.selectedMeter.set(meter),
        error: (err) => console.error('Failed to load meter details:', err),
      });
  }

  private prepareMeterForUpdate(meter: Meter): any {
    console.log("Meter Service, before update" + JSON.stringify(meter, null, 2))
    const payload: any = { ...meter };

    payload.placeId = meter['place']?.placeId ?? meter['placeId'] ?? null;
    payload.commodityId = meter['commodity']?.commodityId ?? meter['commodityId'] ?? null;
    payload.primaryUseId = meter['primaryUse']?.primaryUseId ?? meter['primaryUseId'] ?? null;
    payload.meterTimeZoneId = meter['meterTimeZone']?.timeZoneId ?? meter['meterTimeZoneId'] ?? null;

    delete payload.place;
    delete payload.commodity;
    delete payload.primaryUse;
    delete payload.meterTimeZone;

    console.log("Meter Service, after flatten" + JSON.stringify(payload, null, 2))

    return payload;
  }

  updateMeter(updatedMeter: Meter): Observable<Meter> {
    this.saving.set(true);
    const url = `${this.baseUrl}/${updatedMeter.meterId}`;

    const payload = this.prepareMeterForUpdate(updatedMeter);
    console.log('updating:', payload);

    return this.http.put<Meter>(url, payload)
      .pipe(
        tap(response => console.log('update response:', response)),
        finalize(() => this.saving.set(false))
      );
  }

  reloadSelectedMeter(): void {
    const meter = this.selectedMeter();
    if (!meter) return;

    this.loading.set(true);
    this.getMeterById(meter.meterId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (fresh) => this.selectedMeter.set(fresh),
        error: (err) => console.error('Failed to refresh meter:', err),
      });
  }
}
