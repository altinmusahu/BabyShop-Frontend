import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { IntlProvider } from 'use-intl';
import { timeZone } from '@/shared/i18n/config';
import fr from '@/shared/i18n/messages/fr.json';
import { ToastProvider } from '@/shared/ui';

/** Renders with the providers every page has: French messages, router and toasts. */
export function renderWithProviders(ui: ReactElement) {
  return {
    user: userEvent.setup(),
    ...render(
      <IntlProvider locale="fr" messages={fr} timeZone={timeZone}>
        <MemoryRouter>
          <ToastProvider>{ui}</ToastProvider>
        </MemoryRouter>
      </IntlProvider>,
    ),
  };
}
