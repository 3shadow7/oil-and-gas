import { Pipe, PipeTransform } from '@angular/core';
import ar from '../../i18n/ar.json';

export interface Dict {
  [key: string]: string | Dict;
}

/** Looks up a dotted key such as "hero.title" in the Arabic dictionary. */
export function translate(key: string, dict: Dict = ar as Dict): string {
  let node: string | Dict | undefined = dict;
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return key;
    node = node[part];
  }
  return typeof node === 'string' ? node : key;
}

@Pipe({ name: 't' })
export class TranslatePipe implements PipeTransform {
  transform(key: string): string {
    return translate(key);
  }
}
