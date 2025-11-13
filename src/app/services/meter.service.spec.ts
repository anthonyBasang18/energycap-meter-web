import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MeterService, Meter } from './meter.service';
import { environment } from '../../environments/environment';

describe('MeterService', () => {
  let service: MeterService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBaseUrl}/meter`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(MeterService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('loadMeters', () => {
    it('should load meters and update signals', () => {
      const mockMeters: Meter[] = [
        { meterId: 1, meterCode: 'M001', meterInfo: 'Test Meter 1', active: true },
        { meterId: 2, meterCode: 'M002', meterInfo: 'Test Meter 2', active: false }
      ];

      service.loadMeters(1, 10);

      expect(service.loading()).toBe(true);

      const req = httpMock.expectOne(`${baseUrl}?pageNumber=1&pageSize=10`);
      expect(req.request.method).toBe('GET');

      req.flush(mockMeters, {
        headers: {
          'PageNumber': '1',
          'PageSize': '10',
          'TotalPages': '5',
          'TotalNumberOfRecords': '50'
        }
      });

      expect(service.meters()).toEqual(mockMeters);
      expect(service.loading()).toBe(false);
      expect(service.pagination().pageNumber).toBe(1);
      expect(service.pagination().pageSize).toBe(10);
      expect(service.pagination().totalPages).toBe(5);
      expect(service.pagination().totalItems).toBe(50);
    });

    it('should handle errors',()=> {
      service.loadMeters();

      const req = httpMock.expectOne(`${baseUrl}?pageNumber=1&pageSize=10`);
      req.error(new ProgressEvent('error'));

      expect(service.loading()).toBe(false);
    });
  });

  describe('getMeterById', () => {
    it('should fetch single meter', (done) => {
      const mockMeter: Meter = {
        meterId: 1,
        meterCode: 'M001',
        meterInfo: 'Test Meter',
        meterDescription: 'Description',
        active: true
      };

      service.getMeterById(1).subscribe(meter => {
        expect(meter).toEqual(mockMeter);
        done();
      });

      const req = httpMock.expectOne(`${baseUrl}/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockMeter);
    });
  });

  describe('selectMeter', () => {
    it('should load meter and update selectedMeter signal', () => {
      const mockMeter: Meter = {
        meterId: 2,
        meterCode: 'M002',
        meterInfo: 'Selected Meter',
        active: true
      };

      service.selectMeter(2);

      expect(service.loading()).toBe(true);

      const req = httpMock.expectOne(`${baseUrl}/2`);
      req.flush(mockMeter);

      expect(service.selectedMeter()).toEqual(mockMeter);
      expect(service.loading()).toBe(false);
    });
  });

  describe('updateMeter', () => {
    it('should send PUT request with complete meter object', (done) => {
      const updatedMeter: Meter = {
        meterId: 5,
        meterCode: 'M005',
        meterInfo: 'Updated Info',
        meterDescription: 'New description',
        active: false,
        someExtraField: 'preserved'
      };

      service.updateMeter(updatedMeter).subscribe(result => {
        expect(result).toEqual(updatedMeter);
        done();
      });

      expect(service.saving()).toBe(true);

      const req = httpMock.expectOne(`${baseUrl}/5`);
      expect(req.request.method).toBe('PUT');

      expect(req.request.body.meterId).toBe(5);
      expect(req.request.body.meterCode).toBe('M005');
      expect(req.request.body.meterInfo).toBe('Updated Info');
      expect(req.request.body.someExtraField).toBe('preserved');

      req.flush(updatedMeter);

      expect(service.saving()).toBe(false);
    });
  });

});
