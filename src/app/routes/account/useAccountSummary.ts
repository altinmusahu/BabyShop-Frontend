import { useQuery } from '@tanstack/react-query';
import { accountQueries } from '@/features/account';
import { useCurrentUser } from '@/features/auth';
import { birthListQueries } from '@/features/birthList';
import { orderQueries } from '@/features/orders';
import { useWishlist } from '@/features/wishlist';

/** What the account menu and dashboard count: orders, list progress, favourites, addresses, baby. */
export function useAccountSummary() {
  const { user } = useCurrentUser();
  const userId = user?.id ?? '';
  const enabled = user !== null;
  const orders = useQuery({ ...orderQueries.mine(userId), enabled });
  const addresses = useQuery({ ...accountQueries.addresses(userId), enabled });
  const children = useQuery({ ...accountQueries.children(userId), enabled });
  const list = useQuery({ ...birthListQueries.mine(userId), enabled });
  const wishlist = useWishlist();
  const expected = children.data?.find((child) => child.dueDate && !child.birthDate);
  const listData = list.data;

  return {
    user,
    orders: orders.data,
    addresses: addresses.data,
    favoriteCount: wishlist.count,
    wishlist: wishlist.items.data,
    dueDate: expected?.dueDate ?? null,
    list: listData,
    listPercent:
      listData && listData.totalCount > 0
        ? Math.round((listData.offeredCount / listData.totalCount) * 100)
        : null,
  };
}
