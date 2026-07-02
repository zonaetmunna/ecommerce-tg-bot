import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { TonConnectButton } from '@tonconnect/ui-react';
import {
  ClipboardList,
  LifeBuoy,
  ChevronRight,
  ChevronDown,
  User as UserIcon,
  Share2,
  HelpCircle,
  ShoppingBag,
  Wallet,
  Star,
  Moon,
  Globe,
} from 'lucide-react';
import { Page } from '@/components/Page';
import { Screen } from '@/components/shop/kit';
import { getStoredUser } from '@/lib/auth';
import { useMyOrders } from '@/lib/queries';
import { formatUsd, formatDate } from '@/lib/format';

const BOT_USERNAME = 'ZonaetShop_bot';

const FAQS = [
  { q: 'How does delivery work?', a: 'Everything is digital — after your payment is confirmed, your item (code, account, or file) is revealed instantly in "My Orders" and sent to you by the bot.' },
  { q: 'How do I pay?', a: 'At checkout you get a TON amount, an address, and a comment. Pay with any TON wallet (or the connected one), including the exact comment, then tap "I\'ve paid".' },
  { q: 'Why must I include the comment?', a: 'The payment comment is how we match your transaction to your order. Without it we can\'t confirm your payment.' },
  { q: 'Is my payment safe?', a: 'Payments go straight to the shop\'s TON wallet on-chain. We never see your wallet keys.' },
];

export function SettingsPage() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : '';

  const orders = useMyOrders();
  const orderCount = orders.data?.length ?? 0;
  const totalSpent = orders.data?.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.total, 0) ?? 0;

  const [faqOpen, setFaqOpen] = useState(false);

  const shareShop = () => {
    const link = `https://t.me/${BOT_USERNAME}`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent('Check out Zonaet — digital goods, pay with TON 🛍️')}`;
    const tg = (window as unknown as { Telegram?: { WebApp?: { openTelegramLink?: (u: string) => void } } }).Telegram?.WebApp;
    if (tg?.openTelegramLink) tg.openTelegramLink(url);
    else window.open(url, '_blank');
  };

  return (
    <Page>
      <Screen className="space-y-5">
        <h1 className="pt-1 text-xl font-bold">Settings</h1>

        {/* Profile */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon size={24} className="text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-semibold">{fullName || 'Guest'}</span>
              {user?.isPremium && <Star size={14} className="fill-amber-400 text-amber-400" />}
            </div>
            {user?.username && <div className="text-sm text-muted-foreground">@{user.username}</div>}
            {user?.telegramId && <div className="text-xs text-muted-foreground">ID: {user.telegramId}</div>}
          </div>
        </div>

        {/* Activity */}
        <div className="grid grid-cols-2 gap-3">
          <StatTile icon={<ShoppingBag size={16} />} label="Orders" value={orderCount} />
          <StatTile icon={<Wallet size={16} />} label="Spent" value={formatUsd(totalSpent)} />
        </div>

        {/* TON wallet */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-1 text-sm font-medium">TON wallet</div>
          <p className="mb-3 text-xs text-muted-foreground">Connect a wallet to pay faster at checkout.</p>
          <TonConnectButton />
        </div>

        {/* Menu */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <Row icon={<ClipboardList size={18} />} label="My Orders" onClick={() => navigate('/orders')} />
          <Divider />
          <Row icon={<LifeBuoy size={18} />} label="Support" onClick={() => navigate('/tickets')} />
          <Divider />
          <Row icon={<Share2 size={18} />} label="Share the shop" onClick={shareShop} />
        </div>

        {/* How it works (FAQ) */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <button
            onClick={() => setFaqOpen((o) => !o)}
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-secondary"
          >
            <HelpCircle size={18} className="text-muted-foreground" />
            <span className="flex-1 text-sm font-medium">How it works</span>
            {faqOpen ? (
              <ChevronDown size={16} className="text-muted-foreground" />
            ) : (
              <ChevronRight size={16} className="text-muted-foreground" />
            )}
          </button>
          {faqOpen && (
            <div className="space-y-3 border-t border-border px-4 py-3">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <div className="text-sm font-medium">{f.q}</div>
                  <div className="mt-0.5 text-sm text-muted-foreground">{f.a}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preferences */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <InfoRow icon={<Moon size={18} />} label="Theme" value="Follows Telegram" />
          <Divider />
          <InfoRow icon={<Globe size={18} />} label="Language" value={(user?.languageCode ?? '—').toUpperCase()} />
          {user?.createdAt && (
            <>
              <Divider />
              <InfoRow icon={<UserIcon size={18} />} label="Member since" value={formatDate(user.createdAt)} />
            </>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">Zonaet · digital goods · TON payments · v1.0</p>
      </Screen>
    </Page>
  );
}

function StatTile({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-xl font-bold">{value}</div>
    </div>
  );
}

function Row({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-secondary">
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight size={16} className="text-muted-foreground" />
    </button>
  );
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex w-full items-center gap-3 px-4 py-3.5">
      <span className="text-muted-foreground">{icon}</span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <span className="text-sm text-muted-foreground">{value}</span>
    </div>
  );
}

function Divider() {
  return <div className="mx-4 h-px bg-border" />;
}
