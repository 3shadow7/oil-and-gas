import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONTACT, DEPARTMENTS } from '../../core/content';
import { TranslatePipe } from '../../core/i18n';

@Component({
  selector: 'app-site-footer',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './site-footer.scss',
  template: `
    <footer id="contact" class="footer">
      <div class="footer__inner">
        <div class="footer__col footer__col--wide">
          <img
            class="footer__logo"
            src="assets/logo-200.png"
            srcset="assets/logo-200.png 200w, assets/logo-300.png 300w, assets/logo.png 378w"
            sizes="146px"
            width="146"
            height="96"
            loading="lazy"
            decoding="async"
            [alt]="'brand.logoAlt' | t"
          />
          <h2>{{ 'footer.contactTitle' | t }}</h2>
          <p class="footer__line">{{ contact.address }}</p>
          <p class="footer__line">
            <span class="visually-hidden">{{ 'footer.phoneLabel' | t }}:</span>
            @for (ph of contact.phones; track ph.tel; let last = $last) {
              <a [href]="'tel:' + ph.tel"
                ><bdi dir="ltr">{{ ph.label }}</bdi></a
              >@if (!last) {
                <span aria-hidden="true"> / </span>
              }
            }
          </p>
          <p class="footer__line">
            <span class="visually-hidden">{{ 'footer.emailLabel' | t }}:</span>
            <a [href]="'mailto:' + contact.email"
              ><bdi dir="ltr">{{ contact.email }}</bdi></a
            >
          </p>
        </div>
        <div class="footer__col">
          <p class="footer__label">{{ 'footer.departmentsTitle' | t }}</p>
          <p>
            @for (d of departments; track d.id) {
              {{ d.name }}<br />
            }
          </p>
        </div>
      </div>
      <p class="footer__copy">{{ 'footer.copyright' | t }}</p>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly departments = DEPARTMENTS;
  protected readonly contact = CONTACT;
}
