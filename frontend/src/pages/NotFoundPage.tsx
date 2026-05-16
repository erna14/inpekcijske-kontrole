import { Button, Center, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconCompassOff } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <Center mih="60vh">
      <Stack align="center" gap="md" maw={440} ta="center">
        <ThemeIcon size={72} radius="xl" variant="light" color="brand">
          <IconCompassOff size={36} />
        </ThemeIcon>
        <Title order={2}>Page not found</Title>
        <Text c="dimmed">
          The page you are looking for does not exist or has been moved. Check
          the URL or return to the dashboard.
        </Text>
        <Button component={Link} to="/" mt="sm">
          Back to dashboard
        </Button>
      </Stack>
    </Center>
  );
}
