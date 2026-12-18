import { useState } from 'react';
import { Button, Dialog, Flex, Typography } from '@strapi/design-system';
import { Archive } from '@strapi/icons';
import { useAuth, useNotification } from '@strapi/strapi/admin';

const FRONTEND_URL = (process.env.STRAPI_ADMIN_FRONTEND_URL ?? 'http://localhost:3000').replace(/\/$/, '');

type ArchiveResponse = {
  ok: boolean;
  message: string;
  archived?: { bookName: string; author?: string | null };
};

const ArchiveBookPanel = () => {
  const { toggleNotification } = useNotification();
  const token = useAuth('ArchiveBookPanel', (state) => state.token);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const archive = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${FRONTEND_URL}/api/archive-book`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = (await res.json().catch(() => null)) as ArchiveResponse | null;

      if (res.ok && body?.ok) {
        toggleNotification({ type: 'success', message: body.message });
      } else {
        toggleNotification({
          type: res.status === 409 ? 'warning' : 'danger',
          message: body?.message ?? `Archive failed (${res.status})`,
        });
      }
    } catch {
      toggleNotification({
        type: 'danger',
        message: `Could not reach the frontend at ${FRONTEND_URL}`,
      });
    } finally {
      setIsLoading(false);
      setIsOpen(false);
    }
  };

  return (
    <Flex direction="column" alignItems="stretch" gap={2}>
      <Typography variant="pi" textColor="neutral600">
        Saves the live book of the moment to the Archived Books collection.
      </Typography>
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Trigger>
          <Button variant="secondary" startIcon={<Archive />} fullWidth loading={isLoading}>
            Archive current book
          </Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>Archive current book?</Dialog.Header>
          <Dialog.Body>
            A copy of the currently published book of the moment will be added to Archived Books.
            Nothing on the home page changes.
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Cancel>
              <Button variant="tertiary">Cancel</Button>
            </Dialog.Cancel>
            <Button onClick={archive} loading={isLoading}>
              Archive
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </Flex>
  );
};

export { ArchiveBookPanel };