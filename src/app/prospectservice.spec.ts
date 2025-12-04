import { TestBed } from '@angular/core/testing';

import { Prospectservice } from './prospectservice';

describe('Prospectservice', () => {
  let service: Prospectservice;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Prospectservice);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
