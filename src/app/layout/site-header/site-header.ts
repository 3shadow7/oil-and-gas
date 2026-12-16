import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './site-header.scss',
  host: { '(document:keydown.escape)': 'onEscape()' },
  template: `
    <header class="header">
      <a class="brand" routerLink="/" [attr.aria-label]="'brand.home' | t">
        <img
          class="brand__logo"
          src="assets/logo-200.png"
          srcset="assets/logo-200.png 200w, assets/logo-300.png 300w, assets/logo.png 378w"
          sizes="97px"
          width="97"
          height="64"
          fetchpriority="high"
          [alt]="'brand.logoAlt' | t"
        />
        <span>{{ 'brand.line1' | t }}<br />{{ 'brand.line2' | t }}</span>
      </a>
      <button
        #menuButton
        type="button"
        class="menu-btn"
        aria-controls="site-nav"
        [attr.aria-expanded]="open()"
        (click)="toggle()"
      >
        <span class="menu-btn__bars" aria-hidden="true"></span>
        <span class="visually-hidden">{{ 'nav.menu' | t }}</span>
      </button>
      <nav
        id="site-nav"
        class="nav"
        [class.nav--open]="open()"
        [attr.aria-label]="'nav.label' | t"
      >
        @for (item of items; track item.key) {
          <a
            [routerLink]="item.path ?? '/'"
            [fragment]="item.path ? undefined : item.key"
            (click)="close()"
            >{{ 'nav.' + item.key | t }}</a
          >
        }
      </nav>
    </header>
  `,
})
export class SiteHeader {
  protected readonly items: readonly { key: string; path?: string }[] = [
    { key: 'about', path: '/about' },
    { key: 'departments' },
    { key: 'admission', path: '/admission' },
    { key: 'news' },
    { key: 'contact', path: '/contact' },
  ];
  protected readonly open = signal(false);
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  protected close(): void {
    this.open.set(false);
  }

  protected onEscape(): void {
    if (this.open()) {
      this.close();
      this.menuButton().nativeElement.focus();
    }
  }
}
