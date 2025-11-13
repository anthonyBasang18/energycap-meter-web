import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { signal } from '@angular/core';

import { MeterDetailComponent } from './meter-detail.component';
import { MeterService, Meter } from '../../../services/meter.service';

describe('MeterDetailComponent', () => {
  let component: MeterDetailComponent;
  let fixture: ComponentFixture<MeterDetailComponent>;
  let meterService: jasmine.SpyObj<MeterService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  const testMeter: Meter = {
    meterId: 1,
    meterCode: 'TEST-001',
    meterInfo: 'Test Meter Name',
    meterDescription: 'This is a test meter',
    active: true
  };

  beforeEach(async () => {
    const meterServiceSpy = jasmine.createSpyObj('MeterService', ['updateMeter'], {
      selectedMeter: signal<Meter | null>(null),
      loading: signal(false),
      saving: signal(false)
    });

    const snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);


    await TestBed.configureTestingModule({
      imports: [MeterDetailComponent, ReactiveFormsModule],
      providers: [
        { provide: MeterService, useValue: meterServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MeterDetailComponent);
    component = fixture.componentInstance;
    meterService = TestBed.inject(MeterService) as jasmine.SpyObj<MeterService>;
    snackBar = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;

    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Validation', () => {
    it('should require meter info and code', () => {
      expect(component.form.get('meterInfo')?.hasError('required')).toBe(true);
      expect(component.form.get('meterCode')?.hasError('required')).toBe(true);
      expect(component.form.valid).toBe(false);
    });

    it('should be valid when required fields are filled', () => {
      component.form.patchValue({
        meterInfo: 'Test Meter',
        meterCode: 'TEST-001'
      });

      expect(component.form.valid).toBe(true);
    });
  });

  describe('Loading Meter Data', () => {
    it('should populate form when a meter is selected', () => {

      meterService.selectedMeter.set(testMeter);
      fixture.detectChanges();


      expect(component.form.value.meterInfo).toBe('Test Meter Name');
      expect(component.form.value.meterCode).toBe('TEST-001');
      expect(component.form.value.meterDescription).toBe('This is a test meter');
      expect(component.form.value.active).toBe(true);
    });
  });

  describe('Saving Changes', () => {
    beforeEach(() => {

      meterService.selectedMeter.set(testMeter);
      fixture.detectChanges();
    });

    it('should save meter changes', () => {

      meterService.updateMeter.and.returnValue(of(testMeter));

      component.form.patchValue({ meterInfo: 'Updated Meter Name' });

      component.save();

      expect(meterService.updateMeter).toHaveBeenCalled();

      const savedData = meterService.updateMeter.calls.mostRecent().args[0];
      expect(savedData.meterInfo).toBe('Updated Meter Name');
      expect(savedData.meterId).toBe(1);
    });

  });
});
