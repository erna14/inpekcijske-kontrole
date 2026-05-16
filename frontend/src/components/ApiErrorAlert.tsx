import { Alert } from '@mantine/core';

type ApiErrorAlertProps = {
  error?: string | null;
};

export function ApiErrorAlert({ error }: ApiErrorAlertProps) {
  if (!error) {
    return null;
  }
  return (
    <Alert color="red" mb="md" title="Request failed">
      {error}
    </Alert>
  );
}
