import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import {
  AdminUserModel,
  hashPassword,
  CategoryModel,
  ProductModel,
  StockItemModel,
} from './models/index.js';
import { slugify } from './utils/slug.js';

async function seed() {
  await connectDB();

  // 1. Admin
  const existingAdmin = await AdminUserModel.findOne({ email: env.ADMIN_EMAIL.toLowerCase() });
  if (!existingAdmin) {
    await AdminUserModel.create({
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: await hashPassword(env.ADMIN_PASSWORD),
      name: env.ADMIN_NAME,
      role: 'superadmin',
    });
    logger.info(`Seeded admin: ${env.ADMIN_EMAIL} / ${env.ADMIN_PASSWORD}`);
  } else {
    logger.info('Admin already exists, skipping');
  }

  // 2. Categories
  const categoryDefs = [
    { title: 'Accounts', description: 'Ready-to-use digital accounts' },
    { title: 'Gift Cards', description: 'Prepaid codes & vouchers' },
    { title: 'Software Keys', description: 'License keys & activations' },
  ];
  const categories: Record<string, string> = {};
  for (const def of categoryDefs) {
    const slug = slugify(def.title);
    const cat = await CategoryModel.findOneAndUpdate(
      { slug },
      { ...def, slug, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    categories[def.title] = cat.id;
  }
  logger.info(`Seeded ${Object.keys(categories).length} categories`);

  // 3. Products (+ stock)
  const productDefs = [
    { title: 'Streaming Account — 1 Month', price: 4.99, category: 'Accounts', stock: 10 },
    { title: 'Cloud Storage Account', price: 9.99, category: 'Accounts', stock: 5 },
    { title: '$10 Gift Card', price: 10, category: 'Gift Cards', stock: 8 },
    { title: 'Office Suite License Key', price: 19.99, category: 'Software Keys', stock: 6 },
  ];

  for (const def of productDefs) {
    const slug = slugify(def.title);
    const product = await ProductModel.findOneAndUpdate(
      { slug },
      {
        title: def.title,
        slug,
        description: `${def.title} — instant digital delivery after payment.`,
        categoryId: categories[def.category],
        price: def.price,
        currency: 'USD',
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const current = await StockItemModel.countDocuments({ productId: product.id, status: 'available' });
    const need = def.stock - current;
    if (need > 0) {
      const docs = Array.from({ length: need }, (_, i) => ({
        productId: product.id,
        payload: `${slug.toUpperCase()}-CODE-${current + i + 1}`,
        status: 'available' as const,
      }));
      await StockItemModel.insertMany(docs);
    }
  }
  logger.info(`Seeded ${productDefs.length} products with stock`);

  await disconnectDB();
  logger.info('✅ Seed complete');
  process.exit(0);
}

seed().catch((err) => {
  logger.error('Seed failed', err);
  process.exit(1);
});
