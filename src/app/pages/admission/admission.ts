import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ADMISSION, CONTACT, DEPARTMENTS } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { DepartmentCard } from '../../shared/department-card/department-card';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-admission-page',
  imports: [RouterLink, TranslatePipe, DepartmentCard, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './admission.scss',
  templateUrl: './admission.html',
})
export class AdmissionPage {
  protected readonly admission = ADMISSION;
  protected readonly departments = DEPARTMENTS;
  protected readonly contact = CONTACT;

  constructor() {
    usePageDescription(() => translate('admissionPage.lead'));
  }
}
