import { Pipe, PipeTransform } from '@angular/core';
import adminAr from '../../i18n/admin-ar.json';
import { Dict, translate } from '../core/i18n';

/** نصوص لوحة التحكم: قاموس مستقل يُحمَّل مع حزمة /admin فقط. */
export function adminText(key: string): string {
  return translate(key, adminAr as Dict);
}

@Pipe({ name: 'ta' })
export class AdminTranslatePipe implements PipeTransform {
  transform(key: string): string {
    return adminText(key);
  }
}
