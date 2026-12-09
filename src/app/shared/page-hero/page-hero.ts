import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** الشريط الداكن في أعلى الصفحات الداخلية: رابط رجوع، عنوان، وسم اختياري، وسطر تمهيدي. */
@Component({
  selector: 'app-page-hero',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './page-hero.scss',
  template: `
    <section class="page-hero">
      <div class="page-hero__inner">
        <a class="page-hero__back" routerLink="/" [fragment]="backFragment()">{{ backLabel() }}</a>
        <div class="page-hero__title">
          <h1>{{ title() }}</h1>
          <ng-content select="[badge]" />
        </div>
        @if (lead()) {
          <p class="page-hero__lead">{{ lead() }}</p>
        }
      </div>
    </section>
  `,
})
export class PageHero {
  readonly title = input.required<string>();
  readonly backLabel = input.required<string>();
  readonly backFragment = input<string>();
  readonly lead = input<string>();
}
