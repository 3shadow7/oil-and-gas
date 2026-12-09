import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DEPARTMENTS, Department } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-department-page',
  imports: [RouterLink, TranslatePipe, DepartmentCard, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './department.scss',
  templateUrl: './department.html',
})
export class DepartmentPage {
  private readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))));

  /** المسار لا يطابق إلا معرّفاً معروفاً (انظر canMatch في app.routes.ts) */
  protected readonly department = computed<Department>(
    () => DEPARTMENTS.find((d) => d.id === this.id()) ?? DEPARTMENTS[0],
  );
  protected readonly others = computed(() => DEPARTMENTS.filter((d) => d.id !== this.department().id));
  protected readonly isSoon = computed(() => this.department().status === 'soon');

  constructor() {
    usePageDescription(() => this.department().about[0]);
  }
}
