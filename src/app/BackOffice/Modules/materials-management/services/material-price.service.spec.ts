import { TestBed } from '@angular/core/testing';

import { MaterialPriceService } from './material-price.service';

describe('MaterialPriceService', () => {
  let service: MaterialPriceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MaterialPriceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
