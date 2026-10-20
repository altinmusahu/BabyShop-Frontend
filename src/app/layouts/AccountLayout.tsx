import { Outlet } from 'react-router';
import { Container } from '@/shared/ui';
import { AccountNav } from '../routes/account/AccountNav';
import { MobileTabBar } from './site/MobileTabBar';

/** "Mon compte": the menu on the left (desktop), the page on the right, tabs at the bottom on phones. */
export function AccountLayout() {
  return (
    <>
      <Container className="grid gap-8 py-8 lg:grid-cols-[17rem_1fr] lg:gap-10 lg:py-12">
        <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <AccountNav variant="card" />
        </aside>
        <div className="min-w-0 pb-20 lg:pb-0">
          <Outlet />
        </div>
      </Container>
      <MobileTabBar />
    </>
  );
}
