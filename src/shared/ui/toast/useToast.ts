import { use } from 'react';
import { ToastContext, type ShowToast } from './context';

/** `const toast = useToast(); toast('Body croisé est dans votre panier')` */
export function useToast(): ShowToast {
  const show = use(ToastContext);
  if (!show) throw new Error('useToast must be used inside <ToastProvider>.');
  return show;
}
