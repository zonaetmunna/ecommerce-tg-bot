import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { TonConnectButton } from '@tonconnect/ui-react';
import { ClipboardList, LifeBuoy, ChevronRight, User as UserIcon } from 'lucide-react';
import { Page } from '@/components/Page';
import { Screen } from '@/components/shop/kit';
import { getStoredUser } from '@/lib/auth';

export function SettingsPage() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : '';

  return (
    <Page>
      <Screen className="space-y-5">
        <h1 className="pt-1 text-xl font-bold">Settings</h1>

        {/* Profile */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-secondary">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon size={24} className="text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <div className="truncate font-semibold">{fullName || 'Guest'}</div>
            {user?.username && <div className="text-sm text-muted-foreground">@{user.username}</div>}
          </div>
        </div>

        {/* TON wallet */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-1 text-sm font-medium">TON wallet</div>
          <p className="mb-3 text-xs text-muted-foreground">Connect a wallet to pay faster at checkout.</p>
          <TonConnectButton />
        </div>

        {/* Links */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Row icon={<ClipboardList size={18} />} label="My Orders" onClick={() => navigate('/orders')} />
          <div className="mx-4 h-px bg-border" />
          <Row icon={<LifeBuoy size={18} />} label="Support" onClick={() => navigate('/tickets')} />
        </div>

        <p className="text-center text-xs text-muted-foreground">Zonaet · digital goods · TON payments</p>
      </Screen>
    </Page>
  );
}

function Row({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-secondary">
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight size={16} className="text-muted-foreground" />
    </button>
  );
}
