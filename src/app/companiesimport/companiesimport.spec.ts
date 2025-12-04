import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Companiesimport } from './companiesimport';

describe('Companiesimport', () => {
  let component: Companiesimport;
  let fixture: ComponentFixture<Companiesimport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Companiesimport]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Companiesimport);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
