import { vi } from 'vitest';

const m = vi.hoisted(() => ({
  authCallback: null as null | ((u: { email?: string | null } | null) => void),
  getAuth: vi.fn(() => ({ name: 'auth' })),
  initializeAuth: vi.fn((): unknown => ({ name: 'auth' })),
  onAuthStateChanged: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  initializeApp: vi.fn(() => ({ name: 'app' })),
  getApps: vi.fn(() => [] as unknown[]),
  getApp: vi.fn(() => ({ name: 'existing-app' })),
}));

vi.mock('firebase/app', () => ({ initializeApp: m.initializeApp, getApps: m.getApps, getApp: m.getApp }));
vi.mock('firebase/auth', () => ({
  getAuth: m.getAuth,
  initializeAuth: m.initializeAuth,
  indexedDBLocalPersistence: { type: 'indexeddb' },
  browserLocalPersistence: { type: 'local' },
  onAuthStateChanged: m.onAuthStateChanged,
  signInWithEmailAndPassword: m.signInWithEmailAndPassword,
  signOut: m.signOut,
}));

import { mapFirebaseAuthError } from './firebase-auth';

describe('mapFirebaseAuthError', () => {
  it('maps credential problems to a single non-revealing message', () => {
    for (const c of ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email', 'auth/user-disabled']) {
      expect(mapFirebaseAuthError(c), c).toBe('invalid-credentials');
    }
  });

  it('maps rate limiting, network and setup problems', () => {
    expect(mapFirebaseAuthError('auth/too-many-requests')).toBe('too-many-requests');
    expect(mapFirebaseAuthError('auth/network-request-failed')).toBe('network');
    for (const c of ['auth/operation-not-allowed', 'auth/configuration-not-found', 'auth/unauthorized-domain']) {
      expect(mapFirebaseAuthError(c), c).toBe('unavailable');
    }
    expect(mapFirebaseAuthError('auth/something-else')).toBe('unknown');
    expect(mapFirebaseAuthError(undefined)).toBe('unknown');
  });
});

describe('FirebaseAuth', () => {
  type Ctor = typeof import('./firebase-auth').FirebaseAuth;
  let FirebaseAuth: Ctor;

  beforeEach(async () => {
    vi.clearAllMocks();
    // وحدة جديدة لكل اختبار حتى لا يتسرب تهيئة التطبيق المخزَّنة بين الاختبارات
    vi.resetModules();
    FirebaseAuth = (await import('./firebase-auth')).FirebaseAuth;
    m.initializeApp.mockImplementation(() => ({ name: 'app' }));
    m.initializeAuth.mockImplementation(() => ({ name: 'auth' }));
    m.authCallback = null;
    m.getApps.mockReturnValue([]);
    m.onAuthStateChanged.mockImplementation((_auth: unknown, cb: (u: { email?: string | null } | null) => void) => {
      m.authCallback = cb;
      return () => undefined;
    });
  });

  const settle = () => new Promise((r) => setTimeout(r, 0));

  it('is ready only after the first auth-state notification, and restores a saved session', async () => {
    const auth = new FirebaseAuth();
    let ready = false;
    void auth.ready.then(() => (ready = true));
    await settle();
    expect(ready).toBe(false);
    m.authCallback!({ email: 'admin@zog.test' });
    await auth.ready;
    expect(auth.user()).toEqual({ email: 'admin@zog.test' });
  });

  it('is ready with no user when nobody is signed in, and follows later changes', async () => {
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    expect(auth.user()).toBeNull();
    m.authCallback!({ email: 'a@b.co' });
    expect(auth.user()).toEqual({ email: 'a@b.co' });
    m.authCallback!(null);
    expect(auth.user()).toBeNull();
  });

  it('uses email/password-only auth with local persistence (no popup or redirect support)', async () => {
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    expect(m.initializeAuth).toHaveBeenCalledWith(
      { name: 'app' },
      { persistence: [{ type: 'indexeddb' }, { type: 'local' }] },
    );
  });

  it('falls back to the existing auth instance when it was already initialized', async () => {
    m.initializeAuth.mockImplementation(() => {
      throw new Error('auth/already-initialized');
    });
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    expect(m.getAuth).toHaveBeenCalled();
  });

  it('initializes the app once and reuses an existing one', async () => {
    m.getApps.mockReturnValue([{}]);
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    expect(m.initializeApp).not.toHaveBeenCalled();
    expect(m.getApp).toHaveBeenCalled();
  });

  it('signs in with the email and password and updates the user', async () => {
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    m.signInWithEmailAndPassword.mockResolvedValue({ user: { email: 'admin@zog.test' } });
    await auth.signIn('admin@zog.test', 'secret-pass');
    expect(m.signInWithEmailAndPassword).toHaveBeenCalledWith({ name: 'auth' }, 'admin@zog.test', 'secret-pass');
    expect(auth.user()).toEqual({ email: 'admin@zog.test' });
  });

  it('turns Firebase errors into AuthError codes', async () => {
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!(null);
    await auth.ready;
    m.signInWithEmailAndPassword.mockRejectedValue({ code: 'auth/invalid-credential' });
    await expect(auth.signIn('a@b.co', 'x')).rejects.toMatchObject({ code: 'invalid-credentials' });
    m.signInWithEmailAndPassword.mockRejectedValue({ code: 'auth/too-many-requests' });
    await expect(auth.signIn('a@b.co', 'x')).rejects.toMatchObject({ code: 'too-many-requests' });
    expect(auth.user()).toBeNull();
  });

  it('signs out through Firebase and clears the user', async () => {
    const auth = new FirebaseAuth();
    await settle();
    m.authCallback!({ email: 'admin@zog.test' });
    await auth.ready;
    m.signOut.mockResolvedValue(undefined);
    await auth.signOut();
    expect(m.signOut).toHaveBeenCalledWith({ name: 'auth' });
    expect(auth.user()).toBeNull();
  });

  it('does not hang the panel when Firebase cannot load: ready resolves with no user, sign-in reports a network error', async () => {
    m.initializeApp.mockImplementation(() => {
      throw new Error('boom');
    });
    const auth = new FirebaseAuth();
    await auth.ready;
    expect(auth.user()).toBeNull();
    await expect(auth.signIn('a@b.co', 'x')).rejects.toMatchObject({ code: 'network' });
  });

  it('retries loading Firebase on the next attempt instead of caching the failure', async () => {
    const { getFirebaseApp } = await import('./firebase-app');
    m.initializeApp.mockImplementationOnce(() => {
      throw new Error('offline');
    });
    await expect(getFirebaseApp()).rejects.toThrow('offline');
    await expect(getFirebaseApp()).resolves.toEqual({ name: 'app' });
    expect(m.initializeApp).toHaveBeenCalledTimes(2);
  });
});
