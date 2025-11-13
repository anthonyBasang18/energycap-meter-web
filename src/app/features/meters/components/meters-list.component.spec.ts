import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { MetersListComponent } from './meters-list.component';
import { MeterService, Meter, PaginationInfo } from '../../../services/meter.service';
import { PageEvent } from '@angular/material/paginator';

describe('MetersListComponent', () => {
  let component: MetersListComponent;
  let fixture: ComponentFixture<MetersListComponent>;
  let mockMeterService: jasmine.SpyObj<MeterService>;

  const mockMeters: Meter[] = [
    { meterId: 1, meterCode: 'M001', meterInfo: 'Meter 1', active: true },
    { meterId: 2, meterCode: 'M002', meterInfo: 'Meter 2', active: false }
  ];

  const mockPagination: PaginationInfo = {
    pageNumber: 1,
    pageSize: 10,
    totalPages: 5,
    totalItems: 50
  };

  beforeEach(async () => {
    mockMeterService = jasmine.createSpyObj('MeterService',
      ['selectMeter', 'changePageSize', 'goToPage'],
      {
        meters: signal<Meter[]>([]),
        selectedMeter: signal<Meter | null>(null),
        loading: signal(false),
        pagination: signal(mockPagination)
      }
    );

    await TestBed.configureTestingModule({
      imports: [MetersListComponent],
      providers: [
        { provide: MeterService, useValue: mockMeterService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MetersListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display meters from service', () => {
    mockMeterService.meters.set(mockMeters);
    fixture.detectChanges();

    const compiled = fixture.nativeElement;
    const items = compiled.querySelectorAll('mat-list-item');
    expect(items.length).toBe(2);
  });

  it('should call selectMeter when item clicked', () => {
    mockMeterService.meters.set(mockMeters);
    fixture.detectChanges();

    const firstItem = fixture.nativeElement.querySelector('mat-list-item');
    firstItem.click();

    expect(mockMeterService.selectMeter).toHaveBeenCalledWith(1);
  });

});
