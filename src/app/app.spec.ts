import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';

@Component({ template: 'page' })
class Dummy {}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([
          { path: 'admin', component: Dummy },
          { path: 'admin/login', component: Dummy },
          { path: 'about', component: Dummy },
          { path: '', component: Dummy },
        ]),
      ],
    }).compileComponents();
  });

  it('renders header, main and footer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-site-header')).toBeTruthy();
    expect(el.querySelector('main#main')).toBeTruthy();
    expect(el.querySelector('app-site-footer')).toBeTruthy();
  });

  it('hides the public header and footer on admin pages, and brings them back outside admin', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const el = fixture.nativeElement as HTMLElement;
    for (const url of ['/admin', '/admin/login']) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      expect(el.querySelector('app-site-header'), url).toBeNull();
      expect(el.querySelector('app-site-footer'), url).toBeNull();
      expect(el.querySelector('main#main'), url).toBeTruthy();
    }
    await router.navigateByUrl('/about');
    await fixture.whenStable();
    expect(el.querySelector('app-site-header')).toBeTruthy();
    expect(el.querySelector('app-site-footer')).toBeTruthy();
  });
});
