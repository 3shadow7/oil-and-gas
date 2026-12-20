import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AdminTranslatePipe } from '../../admin-i18n';

/** مكان قائمة الأخبار. الإضافة والتعديل والحذف تأتي في الخطوة التالية. */
@Component({
  selector: 'app-admin-news',
  imports: [AdminTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../../admin.scss',
  template: `
    <h1 class="admin-title">{{ 'news.title' | ta }}</h1>
    <p class="admin-lead">{{ 'news.soon' | ta }}</p>
  `,
})
export class AdminNews {}
