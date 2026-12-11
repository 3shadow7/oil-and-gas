import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ABOUT } from '../../core/content';
import { AboutPage } from './about';

describe('AboutPage', () => {
  it('shows summary, facts, vision/mission/values, facilities and the four departments', async () => {
    await TestBed.configureTestingModule({
      imports: [AboutPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(AboutPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('عن المعهد');
    expect(el.querySelectorAll('#b-summary ~ div p').length).toBe(ABOUT.summary.length);
    expect(el.querySelectorAll('.fact').length).toBe(ABOUT.facts.length);
    expect(el.querySelectorAll('.pillar').length).toBe(3);
    expect(el.querySelectorAll('#b-facilities ~ div li').length).toBe(ABOUT.facilities.length);
    expect(el.querySelectorAll('app-department-card').length).toBe(4);
  });
});
