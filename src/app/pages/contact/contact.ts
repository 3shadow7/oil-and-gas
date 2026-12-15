import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT } from '../../core/content';
import { TranslatePipe, translate } from '../../core/i18n';
import { usePageDescription } from '../../core/site';
import { PageHero } from '../../shared/page-hero/page-hero';

@Component({
  selector: 'app-contact-page',
  imports: [RouterLink, TranslatePipe, PageHero],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
})
export class ContactPage {
  protected readonly contact = CONTACT;

  constructor() {
    usePageDescription(() => `${translate('brand.line1')} ${translate('brand.line2')}: ${translate('contactPage.lead')}`);
  }
}
