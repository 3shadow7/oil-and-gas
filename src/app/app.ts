import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TranslatePipe } from './core/i18n';
import { SiteFooter } from './layout/site-footer/site-footer';
import { SiteHeader } from './layout/site-header/site-header';

const isAdminUrl = (url: string): boolean => /^\/admin(\/|\?|#|$)/.test(url);

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeader, SiteFooter, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">{{ 'skip' | t }}</a>
    @if (!isAdmin()) {
      <app-site-header />
    }
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    @if (!isAdmin()) {
      <app-site-footer />
    }
  `,
})
export class App {
  /** اللوحة بلا ترويسة الموقع ولا تذييله. القيمة الأولى من العنوان قبل اكتمال أول تنقل لتجنّب وميضهما. */
  protected readonly isAdmin = signal(isAdminUrl(inject(Location).path()));

  constructor() {
    inject(Router).events.subscribe((e) => {
      if (e instanceof NavigationEnd) this.isAdmin.set(isAdminUrl(e.urlAfterRedirects));
    });
  }
}
