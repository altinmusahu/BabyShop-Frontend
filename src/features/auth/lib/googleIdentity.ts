/**
 * Google Identity Services ("Sign in with Google" button and One Tap), loaded on demand from
 * Google: https://developers.google.com/identity/gsi/web/reference/js-reference
 * Only the parts the shop uses are typed here.
 */
export type GoogleCredentialResponse = { credential: string; select_by?: string };

type GoogleButtonOptions = {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  logo_alignment?: 'left' | 'center';
  width?: number;
  locale?: string;
};

export type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    context?: 'signin' | 'signup' | 'use';
    itp_support?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: GoogleButtonOptions) => void;
  prompt: () => void;
  cancel: () => void;
  disableAutoSelect: () => void;
};

declare global {
  // Augmenting `Window` needs an interface: a type alias cannot merge with it.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let loading: Promise<GoogleAccountsId> | null = null;

/** Loads Google's script once. Rejects when it is blocked (ad blocker, offline). */
export function loadGoogleIdentity(): Promise<GoogleAccountsId> {
  const ready = window.google?.accounts?.id;
  if (ready) return Promise.resolve(ready);

  loading ??= new Promise<GoogleAccountsId>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      const id = window.google?.accounts?.id;
      if (id) resolve(id);
      else reject(new Error('Google Identity Services did not start.'));
    };
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error('Google Identity Services could not be loaded.'));
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * After signing out, One Tap must not sign the customer straight back in. Only matters when the
 * script is already on the page; otherwise there is nothing to remember.
 */
export function disableGoogleAutoSelect() {
  window.google?.accounts?.id?.disableAutoSelect();
}
