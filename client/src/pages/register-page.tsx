import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, UserRound } from '@/components/brand/icons';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { AuthShell } from '@/components/auth/auth-shell';
import { FieldError, FormAlert } from '@/components/auth/field-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getErrorMessage, registerUser } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(80, 'Name must be at most 80 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (result) => {
      login(result);
      toast.success(`Welcome to StagePass, ${result.user.name.split(' ')[0]}`);
      navigate('/events', { replace: true });
    },
    onError: (error) => {
      const message = getErrorMessage(error);
      form.setError('root', { message });
      toast.error('Could not create your account', { description: message });
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  return (
    <AuthShell
      eyebrow="Make it official"
      title={
        <>
          Good nights start <span className="text-primary italic">here.</span>
        </>
      }
      description="Create your StagePass account and get instant access to every upcoming event."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:text-primary/80">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit((values) => mutation.mutate(values))} className="space-y-4">
        <FormAlert message={form.formState.errors.root?.message} />

        <div className="space-y-1.5">
          <Label htmlFor="register-name">Full name</Label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-name"
              autoComplete="name"
              placeholder="Aryan Belle"
              className="h-11 rounded-xl border-white/10 bg-white/[0.035] pl-10"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register('name')}
            />
          </div>
          <FieldError message={form.formState.errors.name?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-11 rounded-xl border-white/10 bg-white/[0.035] pl-10"
              aria-invalid={Boolean(form.formState.errors.email)}
              {...form.register('email')}
            />
          </div>
          <FieldError message={form.formState.errors.email?.message} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="h-11 rounded-xl border-white/10 bg-white/[0.035] pr-11 pl-10"
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-white/8 hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <FieldError message={form.formState.errors.password?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-confirm">Confirm password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat password"
                className="h-11 rounded-xl border-white/10 bg-white/[0.035] pl-10"
                aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                {...form.register('confirmPassword')}
              />
            </div>
            <FieldError message={form.formState.errors.confirmPassword?.message} />
          </div>
        </div>

        <Button
          type="submit"
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-lg shadow-violet-500/15"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              Create account
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <p className="text-center text-[11px] leading-5 text-muted-foreground">
          By creating an account you agree to keep it classy, show up on time, and have a criminally
          good evening.
        </p>
      </form>
    </AuthShell>
  );
}
