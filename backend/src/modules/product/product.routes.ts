import { Router } from 'express';
import { productController } from './product.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createProductDto, updateProductDto, stockMovementDto } from './product.dto';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/low-stock', (req, res) => productController.getLowStock(req, res));
router.get('/categories', (req, res) => productController.getCategories(req, res));
router.get('/', (req, res) => productController.getAll(req, res));
router.get('/:id', (req, res) => productController.getById(req, res));
router.post('/', requireRole('ADMIN', 'WAREHOUSE'), validate(createProductDto), (req, res) => productController.create(req, res));
router.put('/:id', requireRole('ADMIN', 'WAREHOUSE'), validate(updateProductDto), (req, res) => productController.update(req, res));
router.post('/:id/stock', requireRole('ADMIN', 'WAREHOUSE'), validate(stockMovementDto), (req, res) => productController.recordStockMovement(req, res));

export default router;
