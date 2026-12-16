import { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Mail,
  RefreshCw,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { isGmailAccount } from '../firebase';

type AuthMode = 'login' | 'register' | 'reset';

interface LoginModalProps {
  isOpen: boolean;
  isSigningIn: boolean;
  currentUser: User | null;
  isAuthorized: boolean;
  unverifiedUser: User | null;
  onClose: () => void;
  onLoginEmailPassword: (email: string, password: string) => Promise<void>;
  onRegisterEmailPassword: (
    email: string,
    password: string,
    displayName?: string,
  ) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onLoginGoogle: () => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerification: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

function mapFirebaseAuthError(err: unknown): string {
  if (err instanceof Error && err.message === 'NON_GMAIL_ACCOUNT') {
    return 'Login hanya diperbolehkan menggunakan akun @gmail.com.';
  }
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau password salah, atau akun belum terdaftar.';
    case 'auth/email-already-in-use':
      return 'Email @gmail.com ini sudah terdaftar. Silakan login atau reset password.';
    case 'auth/weak-password':
      return 'Password minimal 6 karakter.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat sebelum mencoba lagi.';
    case 'auth/operation-not-allowed':
      return 'Login Email & Password belum diaktifkan di Firebase Console (Authentication > Sign-in method > Email/Password).';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda lalu coba lagi.';
    case 'auth/popup-blocked':
      return 'Popup login diblokir oleh browser. Izinkan popup atau gunakan form email dan password.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Terjadi kendala saat masuk. Silakan coba lagi.';
  }
}

export function LoginModal({
  isOpen,
  isSigningIn,
  currentUser,
  isAuthorized,
  unverifiedUser,
  onClose,
  onLoginEmailPassword,
  onRegisterEmailPassword,
  onResetPassword,
  onLoginGoogle,
  onResendVerification,
  onCheckVerification,
  onSignOut,
}: LoginModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setInfoMsg(null);
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !isSigningIn) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, isSigningIn, onClose]);

  if (!isOpen) return null;

  const busy = submitting || isSigningIn;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    const trimmedEmail = email.trim().toLowerCase();
    if (!isGmailAccount(trimmedEmail)) {
      setErrorMsg('Login hanya dapat menggunakan akun @gmail.com.');
      return;
    }

    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await onLoginEmailPassword(trimmedEmail, password);
      } else if (mode === 'register') {
        if (password.length < 6) {
          setErrorMsg('Password minimal 6 karakter.');
          setSubmitting(false);
          return;
        }
        await onRegisterEmailPassword(trimmedEmail, password, displayName);
        setInfoMsg(
          'Akun dibuat. Link verifikasi telah dikirim ke Gmail Anda. Cek inbox atau folder Spam.',
        );
      } else {
        await onResetPassword(trimmedEmail);
        setInfoMsg('Link reset password telah dikirim ke Gmail Anda.');
      }
    } catch (err: unknown) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    if (busy) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await onLoginGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (
        code !== 'auth/popup-closed-by-user' &&
        code !== 'auth/cancelled-popup-request'
      ) {
        setErrorMsg(mapFirebaseAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (busy) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await onResendVerification();
      setInfoMsg('Email verifikasi baru telah dikirim ke Gmail Anda.');
    } catch (err: unknown) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    if (busy) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      const verified = await onCheckVerification();
      if (!verified) {
        setErrorMsg(
          'Email belum terverifikasi. Silakan klik link verifikasi di Gmail Anda terlebih dahulu.',
        );
      }
    } catch (err: unknown) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl backdrop-saturate-150 border border-white/65 dark:border-white/15 shadow-[0_24px_60px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[0_24px_60px_rgba(2,6,23,0.72),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LogIn className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2
              id="login-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {unverifiedUser
                ? 'Verifikasi Akun Gmail'
                : mode === 'register'
                  ? 'Daftar Akun Personel'
                  : mode === 'reset'
                    ? 'Reset Password'
                    : 'Masuk Personel'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup jendela masuk"
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {unverifiedUser ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-50/80 dark:bg-amber-950/35 text-xs sm:text-sm text-amber-950 dark:text-amber-100 space-y-1.5">
                <div className="font-semibold">Email belum diverifikasi</div>
                <p className="leading-relaxed text-amber-900 dark:text-amber-200">
                  Kami perlu memverifikasi kepemilikan{' '}
                  <strong className="font-semibold">{unverifiedUser.email}</strong>. Buka Gmail
                  Anda lalu klik link verifikasi, kemudian tekan tombol di bawah.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg border border-red-500/40 bg-red-50/85 dark:bg-red-950/45 text-xs text-red-800 dark:text-red-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-50/85 dark:bg-emerald-950/45 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => void handleCheckVerified()}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Saya Sudah Verifikasi</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleResend()}
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white/80 dark:hover:bg-white/15 transition-colors disabled:opacity-60"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kirim Ulang</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/60 dark:border-white/15 bg-white/55 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/15 transition-colors disabled:opacity-60"
                  >
                    <span>Ganti Akun</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {currentUser && !isAuthorized && (
                <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-50/85 dark:bg-amber-950/40 text-xs text-amber-950 dark:text-amber-100 space-y-2">
                  <p className="leading-relaxed">
                    Anda masuk sebagai pengunjung (
                    <strong className="font-semibold">{currentUser.email}</strong>) yang belum
                    terdaftar. Upload/edit/hapus foto & video, CP personel, dan Buku Kas Band hanya
                    tersedia untuk email terdaftar{' '}
                    <strong className="font-semibold">ponco.hadi@gmail.com</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    disabled={busy}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border border-amber-600/35 bg-white/75 dark:bg-white/10 text-amber-900 dark:text-amber-100 hover:bg-white transition-colors disabled:opacity-60"
                  >
                    Keluar dari Akun Pengunjung
                  </button>
                </div>
              )}

              {mode !== 'reset' && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800/60 border border-white/50 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      mode === 'login'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                      mode === 'register'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Daftar Akun
                  </button>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="login-display-name"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"
                    >
                      Nama Personel (Opsional)
                    </label>
                    <input
                      id="login-display-name"
                      type="text"
                      maxLength={100}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Contoh: Ponco / Budi / Arif"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/70 dark:bg-slate-950/55 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-email-input"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Email (@gmail.com)
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-email-input"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/70 dark:bg-slate-950/55 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                {mode !== 'reset' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="login-password-input"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                      >
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => setMode('reset')}
                          className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Lupa password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <KeyRound
                        className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="login-password-input"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'
                        }
                        className="w-full pl-9 pr-10 py-2 text-sm rounded-lg border border-white/60 dark:border-white/15 bg-white/70 dark:bg-slate-950/55 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg border border-red-500/40 bg-red-50/85 dark:bg-red-950/45 text-xs text-red-800 dark:text-red-200 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{errorMsg}</span>
                  </div>
                )}

                {infoMsg && (
                  <div
                    role="status"
                    className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-50/85 dark:bg-emerald-950/45 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{infoMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors disabled:opacity-60"
                >
                  {mode === 'register' ? (
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {busy
                      ? 'Memproses...'
                      : mode === 'register'
                        ? 'Daftar & Kirim Verifikasi'
                        : mode === 'reset'
                          ? 'Kirim Link Reset Password'
                          : 'Login'}
                  </span>
                </button>

                {mode === 'reset' && (
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="w-full py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  >
                    Kembali ke form Login
                  </button>
                )}
              </form>

              {mode !== 'reset' && (
                <>
                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-300/60 dark:border-white/15" />
                    <span className="px-2.5 text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      atau
                    </span>
                    <div className="flex-grow border-t border-slate-300/60 dark:border-white/15" />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleGoogleClick()}
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-300/80 dark:border-white/15 bg-white/75 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-white/15 transition-colors disabled:opacity-60"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                    </svg>
                    <span>Masuk dengan Google (gmail.com)</span>
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
