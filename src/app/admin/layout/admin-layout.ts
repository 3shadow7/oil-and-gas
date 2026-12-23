import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AdminTranslatePipe } from '../admin-i18n';
import { AUTH_PORT } from '../auth/auth.token';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterOutlet, AdminTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../admin.scss', './admin-layout.scss'],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  private readonly auth = inject(AUTH_PORT);
  private readonly router = inject(Router);
  protected readonly user = this.auth.user;

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/admin/login');
  }
}
