import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DEPARTMENTS } from '../../core/content';
import { DepartmentPage } from './department';

describe('DepartmentPage', () => {
  async function open(id: string) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'departments/:id', component: DepartmentPage }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/departments/${id}`, DepartmentPage);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('shows the name, about text, vision and mission of an active department', async () => {
    const el = await open('petroleum');
    const dept = DEPARTMENTS.find((d) => d.id === 'petroleum')!;
    expect(el.querySelector('h1')?.textContent).toContain(dept.name);
    expect(el.textContent).toContain(dept.vision);
    expect(el.textContent).toContain(dept.mission);
    expect(el.querySelector('.page-hero .badge')).toBeNull();
  });

  it('shows the "soon" badge and the not-active note for an inactive department', async () => {
    const el = await open('it');
    expect(el.querySelector('.page-hero .badge')?.textContent?.trim()).toBe('قريباً');
    expect(el.querySelector('.page-hero__lead')).toBeTruthy();
  });

  it('lists the other three departments as cards', async () => {
    const el = await open('chemical');
    expect(el.querySelectorAll('app-department-card').length).toBe(3);
  });

  for (const d of DEPARTMENTS) {
    it(`shows vision, mission and goals for ${d.id}`, async () => {
      const el = await open(d.id);
      expect(el.querySelectorAll('.pillar').length).toBe(3);
      expect(el.textContent).toContain(d.vision);
      expect(el.textContent).toContain(d.mission);
      expect(el.textContent).toContain(d.goals);
    });
  }

});
