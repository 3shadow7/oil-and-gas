import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ABOUT, CONTACT, DEPARTMENTS } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-about-page',
  imports: [RouterLink, TranslatePipe, DepartmentCard, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class AboutPage {
  protected readonly about = ABOUT;
  protected readonly departments = DEPARTMENTS;
  protected readonly contact = CONTACT;

  constructor() {
    usePageDescription(() => ABOUT.summary[0]);
  }
}
