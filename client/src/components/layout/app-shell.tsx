import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Ticket,
  UserRound,
} from '@/components/brand/icons';
import { Logo } from '@/components/brand/logo';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

const baseNavItems = [
  { to: '/events', label: 'Discover', icon: CalendarDays },
  { to: '/bookings', label: 'My bookings', icon: Ticket },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex h-9 items-center gap-2 border-b-2 px-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors',
    isActive
      ? 'border-primary text-foreground'
      : 'border-transparent text-muted-foreground hover:border-white/20 hover:text-foreground',
  );

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    ...baseNavItems,
    ...(user?.role === 'admin'
      ? [{ to: '/manage', label: 'Manage events', icon: LayoutDashboard }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-white/12 bg-background">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/events" className="outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 border border-white/15 bg-transparent p-1 pr-3 transition-colors hover:border-white/30 hover:bg-white/[0.04]"
                  aria-label="Open profile menu"
                >
                  <Avatar size="sm" className="size-7 rounded-none">
                    <AvatarFallback className="rounded-none bg-paper text-[10px] font-bold text-ink">
                      {getInitials(user?.name ?? 'Stage Pass')}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
                    {user?.name}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 border-white/20 bg-popover">
                <DropdownMenuLabel>
                  <span className="block truncate text-sm font-semibold text-foreground">
                    {user?.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                    {user?.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link to="/bookings">
                      <Ticket className="size-4" />
                      My bookings
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === 'admin' && (
                    <DropdownMenuItem asChild>
                      <Link to="/manage">
                        <LayoutDashboard className="size-4" />
                        Manage events
                      </Link>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="border-white/20 bg-background">
                <SheetHeader>
                  <SheetTitle className="text-left">
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-1 px-4">
                  {navItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 border-l-2 px-3 py-2.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors',
                          isActive
                            ? 'border-primary bg-white/[0.04] text-foreground'
                            : 'border-transparent text-muted-foreground hover:border-white/20 hover:text-foreground',
                        )
                      }
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
                <Separator className="mx-4" />
                <div className="mt-auto space-y-3 p-4">
                  <div className="flex items-center gap-3 border border-white/15 bg-white/[0.03] p-3">
                    <Avatar size="sm" className="rounded-none">
                      <AvatarFallback className="rounded-none bg-paper text-[10px] font-bold text-ink">
                        {getInitials(user?.name ?? 'Stage Pass')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{user?.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    className="h-11 w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] items-center justify-center border border-white/12 bg-[#0f0a17]">
              <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-primary uppercase">
                Setting the stage…
              </p>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <footer className="border-t border-white/12">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Logo compact className="scale-90" />
            <span>Made for nights worth remembering.</span>
          </div>
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="size-3.5" />
            {user?.role === 'admin' ? 'Admin account' : 'Member account'}
          </span>
        </div>
      </footer>
    </div>
  );
}
