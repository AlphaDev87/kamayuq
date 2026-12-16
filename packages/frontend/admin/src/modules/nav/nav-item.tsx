import { cn } from '@affine/admin/utils';
import { NavLink } from 'react-router-dom';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  to: string;
  isActive?: boolean;
  isCollapsed?: boolean;
  /** Globito con un número (kamayuq #73); no se muestra en 0. */
  badge?: number;
}

const navItemBaseClass =
  'group inline-flex h-9 items-center gap-2 rounded-lg text-sm font-medium transition-all duration-150';
const navItemStateClass =
  'text-sidebar-foreground-secondary hover:bg-sidebar-hover hover:text-sidebar-foreground';
const navItemActiveClass =
  'bg-sidebar-active text-sidebar-foreground shadow-sm';

const Badge = ({ count, floating }: { count?: number; floating?: boolean }) =>
  count ? (
    <span
      data-testid="nav-badge"
      className={cn(
        'flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold leading-none text-white',
        floating ? 'absolute -right-1 -top-1' : 'ml-auto'
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  ) : null;

export const NavItem = ({
  icon,
  label,
  to,
  isCollapsed,
  badge,
}: NavItemProps) => {
  const className = ({ isActive }: { isActive: boolean }) =>
    cn(
      navItemBaseClass,
      navItemStateClass,
      isCollapsed ? 'w-9 justify-center px-0' : 'w-full justify-start px-2',
      isActive && navItemActiveClass
    );

  if (isCollapsed) {
    return (
      <NavLink
        to={to}
        className={args => cn(className(args), 'relative')}
        aria-label={label}
      >
        {icon}
        <Badge count={badge} floating />
      </NavLink>
    );
  }

  return (
    <NavLink to={to} className={className}>
      <span className="flex items-center p-0.5">{icon}</span>
      <span className="truncate">{label}</span>
      <Badge count={badge} />
    </NavLink>
  );
};
