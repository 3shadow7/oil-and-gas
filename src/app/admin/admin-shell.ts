import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { useNoIndex } from '../core/site';

/** غلاف اللوحة: وسم عدم الأرشفة مرة واحدة لكل صفحاتها. */
@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<router-outlet />',
})
export class AdminShell {
  constructor() {
    useNoIndex();
  }
}
