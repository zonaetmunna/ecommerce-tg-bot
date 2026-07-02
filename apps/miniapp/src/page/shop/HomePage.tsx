import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, PackageOpen, ClipboardList, LifeBuoy, Settings } from 'lucide-react';
import { Page } from '@/components/Page';
import { Button } from '@/components/ui/button';
import { CartFab } from '@/components/shop/CartFab';
import { Screen, Loading, EmptyState } from '@/components/shop/kit';
import { useCategories, useProducts } from '@/lib/queries';
import { formatUsd } from '@/lib/format';

export function HomePage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState('');

  const categories = useCategories();
  const products = useProducts({ category, search: search.trim() || undefined });

  return (
    <Page back={false}>
      <Screen withBottomBar className="space-y-4">
        <header className="flex items-center justify-between pt-1">
          <h1 className="text-2xl font-bold tracking-tight">Zonaet</h1>
          <div className="flex items-center gap-0.5">
            <IconBtn label="Orders" onClick={() => navigate('/orders')}>
              <ClipboardList size={20} />
            </IconBtn>
            <IconBtn label="Support" onClick={() => navigate('/tickets')}>
              <LifeBuoy size={20} />
            </IconBtn>
            <IconBtn label="Settings" onClick={() => navigate('/settings')}>
              <Settings size={20} />
            </IconBtn>
          </div>
        </header>

        {/* Search */}
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-xl border border-border bg-secondary py-2.5 pl-10 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Categories */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <Chip active={!category} onClick={() => setCategory(undefined)}>
            All
          </Chip>
          {categories.data?.map((c) => (
            <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              {c.title}
            </Chip>
          ))}
        </div>

        {/* Products */}
        {products.isLoading ? (
          <Loading />
        ) : products.data && products.data.items.length > 0 ? (
          <div className="space-y-2.5">
            {products.data.items.map((p) => {
              const stock = p.stock ?? 0;
              return (
                <button
                  key={p.id}
                  onClick={() => navigate(`/product/${p.slug}`)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left transition active:scale-[0.99]"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                    {p.images[0] ? (
                      <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />
                    ) : (
                      <PackageOpen size={24} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{p.title}</div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="font-semibold">{formatUsd(p.price)}</span>
                      {stock > 0 ? (
                        <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-300">
                          In stock
                        </span>
                      ) : (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                          Sold out
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState icon={<PackageOpen size={44} />} title="No products found." />
        )}
      </Screen>
      <CartFab />
    </Page>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClick} aria-label={label} className="text-foreground">
      {children}
    </Button>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
      }`}
    >
      {children}
    </button>
  );
}
