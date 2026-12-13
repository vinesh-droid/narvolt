'use client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

/** Demo sign-in: goes straight to the sample account until auth is connected. */
export function SignInCard() {
  const router = useRouter();
  return (
    <form
      className="card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        router.push('/account');
      }}
    >
      <h2 className="text-xl tracking-[-0.5px]">Sign in</h2>
      <p className="mt-1 text-sm text-steel">Already have a trade account?</p>
      <label htmlFor="si-email" className="mb-1.5 mt-4 block text-sm font-semibold">
        Email
      </label>
      <input id="si-email" type="email" autoComplete="username" className="input" />
      <label htmlFor="si-pass" className="mb-1.5 mt-3 block text-sm font-semibold">
        Password
      </label>
      <input id="si-pass" type="password" autoComplete="current-password" className="input" />
      <Button type="submit" variant="dark" className="mt-4 w-full">
        Sign in
      </Button>
      <p className="mt-2 text-xs text-steel">Demo: opens a sample account.</p>
    </form>
  );
}
