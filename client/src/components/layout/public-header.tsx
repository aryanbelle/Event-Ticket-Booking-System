import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, Sparkles } from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/providers/auth-provider';

const navLinks = [
  { href: '#features', label: 'Why StagePass' },
  { href: '#how-it-works', label: 'How it works' },
];

export function PublicHeader() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-background/65 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-foreground">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <Button asChild className="h-9 rounded-full px-4">
              <Link to="/events">
                Open app
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="h-9 rounded-full px-4">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild className="h-9 rounded-full px-4">
                <Link to="/register">
                  <Sparkles className="size-3.5" />
                  Get started
                </Link>
              </Button>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent className="border-white/10 bg-background/95 backdrop-blur-xl">
            <SheetHeader>
              <SheetTitle className="text-left">
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <Separator className="mx-4" />
            <div className="mt-auto flex flex-col gap-2 p-4">
              {isAuthenticated ? (
                <Button asChild className="h-11 rounded-xl">
                  <Link to="/events" onClick={() => setMobileOpen(false)}>
                    Open app
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" className="h-11 rounded-xl">
                    <Link to="/login" onClick={() => setMobileOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button asChild className="h-11 rounded-xl">
                    <Link to="/register" onClick={() => setMobileOpen(false)}>
                      Create account
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
