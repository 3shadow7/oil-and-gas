import { ABOUT, ADMISSION, DEPARTMENTS } from './content';

describe('content', () => {
  it('every department has the fields the department page needs', () => {
    expect(DEPARTMENTS.map((d) => d.id)).toEqual(['chemical', 'petroleum', 'environmental', 'it']);
    for (const d of DEPARTMENTS) {
      expect(d.about.length, d.id).toBeGreaterThan(0);
      expect(d.vision, d.id).toBeTruthy();
      expect(d.mission, d.id).toBeTruthy();
      expect(d.goals, d.id).toBeTruthy();
      expect(d.study, d.id).toContain('الدبلوم العالي');
    }
  });

  it('department ids are unique and URL-safe', () => {
    const ids = DEPARTMENTS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
  });

  it('has the admission conditions, documents, study notes and transfer rules', () => {
    expect(ADMISSION.conditions.length).toBe(9);
    expect(ADMISSION.documents.length).toBe(9);
    expect(ADMISSION.study.length).toBeGreaterThan(0);
    expect(ADMISSION.transfer.length).toBe(6);
  });

  it('has what the about page needs', () => {
    expect(ABOUT.summary.length).toBe(3);
    expect(ABOUT.facts.some((f) => f.value === '2019')).toBe(true);
    expect(ABOUT.vision).toBeTruthy();
    expect(ABOUT.mission).toBeTruthy();
    expect(ABOUT.values).toBeTruthy();
    expect(ABOUT.facilities.length).toBe(7);
  });
});
