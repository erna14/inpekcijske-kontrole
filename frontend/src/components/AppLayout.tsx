import {
  AppShell,
  Box,
  Burger,
  Group,
  ScrollArea,
  Stack,
  Text,
  ThemeIcon,
  Title,
  rem,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconBuildingFactory2,
  IconChevronRight,
  IconClipboardCheck,
  IconLayoutDashboard,
  IconPackage,
  IconReportAnalytics,
  IconShieldCheck,
} from '@tabler/icons-react';
import type { Icon } from '@tabler/icons-react';
import { Link, NavLink as RouterNavLink, Outlet } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';

type NavItem = {
  to: string;
  label: string;
  description: string;
  icon: Icon;
};

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    description: 'Overview & insights',
    icon: IconLayoutDashboard,
  },
  {
    to: '/products',
    label: 'Products',
    description: 'Registered products',
    icon: IconPackage,
  },
  {
    to: '/inspection-bodies',
    label: 'Inspection Bodies',
    description: 'Authorities & contacts',
    icon: IconBuildingFactory2,
  },
  {
    to: '/inspection-controls',
    label: 'Inspection Controls',
    description: 'Performed inspections',
    icon: IconClipboardCheck,
  },
  {
    to: '/reports',
    label: 'Reports',
    description: 'Aggregated reporting',
    icon: IconReportAnalytics,
  },
];

export function AppLayout() {
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] =
    useDisclosure(false);
  const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 280,
        breakpoint: 'sm',
        collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
      }}
      padding="lg"
    >
      <AppShell.Header
        style={{
          backdropFilter: 'saturate(180%) blur(8px)',
          WebkitBackdropFilter: 'saturate(180%) blur(8px)',
        }}
      >
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger
              opened={mobileOpened}
              onClick={toggleMobile}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
            />
            <Burger
              opened={desktopOpened}
              onClick={toggleDesktop}
              visibleFrom="sm"
              size="sm"
              aria-label="Collapse navigation"
            />
            <Link
              to="/"
              onClick={closeMobile}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Group gap="xs" wrap="nowrap">
                <ThemeIcon
                  size={36}
                  radius="md"
                  variant="gradient"
                  gradient={{ from: 'brand.6', to: 'cyan.5', deg: 135 }}
                >
                  <IconShieldCheck size={22} />
                </ThemeIcon>
                <Box>
                  <Title order={4} lh={1}>
                    Inspect
                    <Text span c="brand.6" inherit>
                      Hub
                    </Text>
                  </Title>
                  <Text size="xs" c="dimmed" lh={1.1}>
                    Product inspection platform
                  </Text>
                </Box>
              </Group>
            </Link>
          </Group>

          <Group gap="sm" wrap="nowrap">
            <ThemeToggle />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <AppShell.Section grow component={ScrollArea} type="never">
          <Stack gap={4}>
            <Text
              size="xs"
              c="dimmed"
              fw={600}
              tt="uppercase"
              px="sm"
              pt="xs"
              pb={4}
              style={{ letterSpacing: rem(0.5) }}
            >
              Workspace
            </Text>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <RouterNavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    [
                      'inspecthub-sidebar-link',
                      isActive ? 'inspecthub-sidebar-link-active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')
                  }
                >
                  {({ isActive }) => (
                    <Group gap="sm" wrap="nowrap" align="flex-start">
                      <ThemeIcon
                        size={36}
                        radius="md"
                        variant={isActive ? 'filled' : 'light'}
                        color="brand"
                      >
                        <Icon size={18} />
                      </ThemeIcon>
                      <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
                        <Text size="sm" fw={600} lh={1.2}>
                          {item.label}
                        </Text>
                        <Text size="xs" c="dimmed" lh={1.2} lineClamp={2}>
                          {item.description}
                        </Text>
                      </Stack>
                      {isActive ? (
                        <IconChevronRight
                          size={14}
                          stroke={1.5}
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                      ) : null}
                    </Group>
                  )}
                </RouterNavLink>
              );
            })}
          </Stack>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>
        <Box maw={1400} mx="auto">
          <Outlet />
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
