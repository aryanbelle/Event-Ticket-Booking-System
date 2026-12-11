import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md text-center">
        <Link to="/" className="inline-flex">
          <Logo />
        </Link>
        <p className="mx-auto mt-10 w-fit border border-primary/40 bg-primary/10 px-3 py-1 font-mono text-[10px] tracking-[0.25em] text-primary uppercase">
          404 / No ticket
        </p>
        <h1 className="mt-4 font-display text-4xl leading-[0.9] tracking-tight">
          This stage is <span className="text-primary italic">empty.</span>
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          The page you’re looking for packed up and went home. Let’s get you back to the good stuff.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Button asChild className="h-11">
            <Link to={isAuthenticated ? '/events' : '/'}>
              <ArrowLeft className="size-4" />
              {isAuthenticated ? 'Back to events' : 'Back home'}
            </Link>
          </Button>
          {!isAuthenticated && (
            <Button asChild variant="outline" className="h-11">
              <Link to="/login">
                <Compass className="size-4" />
                Sign in
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
