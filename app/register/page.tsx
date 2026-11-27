'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api-url';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body.message)) return body.message.join(', ');
    if (typeof body.message === 'string') return body.message;
  } catch {
    return 'Registration failed. Please try again.';
  }
  return 'Registration failed. Please try again.';
}

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setError('');
    setSubmitting(true);
    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password }),
      });
      if (!response.ok) throw new Error(await getErrorMessage(response));
      setSubmitted(true);
    } catch (caught) {
      setError(
        caught instanceof TypeError
          ? 'Unable to reach the registration service. Check that the API is running and configured.'
          : caught instanceof Error
            ? caught.message
            : 'Registration failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-md rounded-3xl shadow-2xl border-0 bg-white/80">
        <CardHeader className="text-center rounded-t-3xl bg-gradient-to-r from-[#0C1838] to-[#1E3A8A] text-white">
          <CardTitle className="text-2xl">Gurudev Video Platform</CardTitle>
          <CardDescription className="text-blue-50">
            Request a learner account
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          {submitted ? (
            <div className="space-y-5 text-center">
              <p className="text-sm text-gray-700">
                Registration submitted. You can sign in after an administrator approves your account.
              </p>
              <Link href="/login">
                <Button className="w-full rounded-xl">Return to sign in</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <Alert variant="destructive" className="rounded-xl">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="register-name">Full name</Label>
                <Input
                  id="register-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  maxLength={254}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                />
                <p className="text-xs text-muted-foreground">Use at least 8 characters.</p>
              </div>
              <Button type="submit" className="w-full rounded-xl" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Request account'}
              </Button>
              <p className="text-center text-sm text-gray-500">
                Already registered?{' '}
                <Link href="/login" className="font-semibold text-blue-900 hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
