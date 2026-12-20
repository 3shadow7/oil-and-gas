import { inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { lazyGuard } from './lazy-guard';

describe('lazyGuard', () => {
  it('runs the loaded guard with injection still available after the async load', async () => {
    class Dep {
      value = 42;
    }
    const real: CanActivateFn = () => inject(Dep).value === 42;
    TestBed.configureTestingModule({ providers: [Dep] });
    const guard = lazyGuard(() => new Promise<CanActivateFn>((r) => setTimeout(() => r(real), 5)));
    const result = await TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(result).toBe(true);
  });
});
