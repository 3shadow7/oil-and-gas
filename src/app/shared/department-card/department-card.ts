import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Department } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-department-card',
  imports: [RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './department-card.scss',
  template: `
    <article class="card" [style.border-block-start-color]="department().color">
      <div class="card__head">
        <h3>{{ department().name }}</h3>
        @if (department().status === 'soon') {
          <span class="badge">{{ 'departments.soon' | t }}</span>
        }
      </div>
      <p>{{ department().text }}</p>
      <a
        class="link-more"
        [routerLink]="['/departments', department().id]"
        [attr.aria-label]="('departments.more' | t) + ': ' + department().name"
      >{{ 'departments.more' | t }}</a>
    </article>
  `,
})
export class DepartmentCard {
  readonly department = input.required<Department>();
}
