import { cn } from '@affine/admin/utils';
import { ROUTES } from '@affine/routes';
import { AccountIcon, SelfhostIcon } from '@blocksuite/icons/rc';
import {
  BarChart3Icon,
  LayoutDashboardIcon,
  ListChecksIcon,
  UserPlusIcon,
} from 'lucide-react';

import { usePendingAccessRequests } from '../access-requests/hooks';
import { NavItem } from './nav-item';
import { ServerVersion } from './server-version';
import { SettingsItem } from './settings-item';
import { UserDropdown } from './user-dropdown';

interface NavProps {
  isCollapsed?: boolean;
}

export function Nav({ isCollapsed = false }: NavProps) {
  const pendingAccessRequests = usePendingAccessRequests();
  return (
    <div
      className={cn(
        'flex h-full flex-grow flex-col justify-between gap-4 py-2',
        isCollapsed && 'overflow-visible'
      )}
    >
      <nav
        className={cn(
          'flex flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto px-2',
          isCollapsed && 'items-center px-0 gap-1 overflow-visible'
        )}
      >
        {environment.isSelfHosted ? null : (
          <NavItem
            to={ROUTES.admin.dashboard}
            icon={<BarChart3Icon size={18} />}
            label="Dashboard"
            isCollapsed={isCollapsed}
          />
        )}
        <NavItem
          to={ROUTES.admin.accounts}
          icon={<AccountIcon fontSize={20} />}
          label="Accounts"
          isCollapsed={isCollapsed}
        />
        {environment.isSelfHosted ? null : (
          <NavItem
            to={ROUTES.admin.workspaces}
            icon={<LayoutDashboardIcon size={18} />}
            label="Workspaces"
            isCollapsed={isCollapsed}
          />
        )}
        <NavItem
          to={ROUTES.admin.queue}
          icon={<ListChecksIcon size={18} />}
          label="Queue"
          isCollapsed={isCollapsed}
        />
        {/* Kamayuq (#35) */}
        <NavItem
          to={ROUTES.admin.accessRequests}
          icon={<UserPlusIcon size={18} />}
          label="Access requests"
          isCollapsed={isCollapsed}
          badge={pendingAccessRequests}
        />
        <SettingsItem isCollapsed={isCollapsed} />
        <NavItem
          to={ROUTES.admin.about}
          icon={<SelfhostIcon fontSize={20} />}
          label="About"
          isCollapsed={isCollapsed}
        />
      </nav>
      <div
        className={cn(
          'flex flex-col gap-2 overflow-hidden px-2',
          isCollapsed && 'items-center px-0 gap-1'
        )}
      >
        <UserDropdown isCollapsed={isCollapsed} />
        {isCollapsed ? null : <ServerVersion />}
      </div>
    </div>
  );
}
