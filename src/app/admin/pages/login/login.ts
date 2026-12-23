import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminTranslatePipe } from '../../admin-i18n';
import { AuthError, AuthErrorCode } from '../../auth/auth';
import { AUTH_PORT } from '../../auth/auth.token';
import { safeReturnUrl } from '../../auth/return-url';

type Field = 'email' | 'password';

// ملاحظة: نموذج بسيط بالإشارات بلا @angular/forms، لأن الحزمة تكبّر الحزمة الرئيسية لكل الزوار.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-admin-login',
  imports: [RouterLink, AdminTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../admin.scss', './login.scss'],
  templateUrl: './login.html',
})
export class AdminLogin {
  private readonly auth = inject(AUTH_PORT);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly values = signal<Record<Field, string>>({ email: '', password: '' });
  protected readonly touched = signal<Record<Field, boolean>>({ email: false, password: false });
  protected readonly loading = signal(false);
  protected readonly error = signal<AuthErrorCode | null>(null);

  /** مفتاح رسالة الخطأ لكل حقل، أو null إن كان سليماً أو لم يُلمس بعد. */
  protected readonly emailError = computed(() => (this.touched().email ? this.check('email') : null));
  protected readonly passwordError = computed(() => (this.touched().password ? this.check('password') : null));

  protected check(field: Field): 'validation.required' | 'validation.email' | null {
    const value = this.values()[field].trim();
    if (!value) return 'validation.required';
    if (field === 'email' && !EMAIL_RE.test(value)) return 'validation.email';
    return null;
  }

  protected onInput(field: Field, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.values.update((v) => ({ ...v, [field]: value }));
  }

  protected onBlur(field: Field): void {
    this.touched.update((t) => ({ ...t, [field]: true }));
  }

  protected async submit(): Promise<void> {
    this.error.set(null);
    this.touched.set({ email: true, password: true });
    const firstInvalid = (['email', 'password'] as const).find((f) => this.check(f));
    if (firstInvalid) {
      this.host.nativeElement.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus();
      return;
    }
    this.loading.set(true);
    try {
      const { email, password } = this.values();
      await this.auth.signIn(email.trim(), password);
      await this.router.navigateByUrl(safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')));
    } catch (e) {
      this.error.set(e instanceof AuthError ? e.code : 'unknown');
    } finally {
      this.loading.set(false);
    }
  }
}
