import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ADMISSION } from '../../core/content';
import { AdmissionPage } from './admission';

describe('AdmissionPage', () => {
  it('lists conditions, documents and transfer rules and shows the four departments', async () => {
    await TestBed.configureTestingModule({
      imports: [AdmissionPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AdmissionPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('القبول والتسجيل');
    expect(el.querySelectorAll('#a-conditions ~ div li').length).toBe(ADMISSION.conditions.length);
    expect(el.querySelectorAll('#a-docs ~ div li').length).toBe(ADMISSION.documents.length);
    expect(el.querySelectorAll('#a-transfer ~ div li').length).toBe(ADMISSION.transfer.length);
    expect(el.querySelectorAll('app-department-card').length).toBe(4);
  });
});
