import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONTACT } from '../../core/content';
import { ContactPage } from './contact';

describe('ContactPage', () => {
  it('shows the address, both phone links and the email link, and nothing that is not in the documents', async () => {
    await TestBed.configureTestingModule({
      imports: [ContactPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ContactPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('التواصل');
    expect(el.textContent).toContain(CONTACT.address);
    const hrefs = Array.from(el.querySelectorAll('a.contact-link')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['tel:+218913607591', 'tel:+218913713211', 'mailto:zog@edu.ly']);
    expect(el.textContent).not.toContain('[');
    expect(el.textContent).not.toContain('ساعات');
  });
});
