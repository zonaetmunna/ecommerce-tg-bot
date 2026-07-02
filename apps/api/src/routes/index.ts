import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { categoryRouter } from './category.routes.js';
import { productRouter } from './product.routes.js';
import { stockRouter } from './stock.routes.js';
import { orderRouter } from './order.routes.js';
import { ticketRouter } from './ticket.routes.js';
import { adminRouter } from './admin.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => res.json({ ok: true, service: 'ecommerce-tg-bot-api' }));
apiRouter.use('/auth', authRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/stock', stockRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/tickets', ticketRouter);
apiRouter.use('/admin', adminRouter);
