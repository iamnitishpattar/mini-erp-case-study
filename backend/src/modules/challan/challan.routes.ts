import { Router } from 'express';
import { challanController } from './challan.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createChallanDto } from './challan.dto';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', (req, res) => challanController.getAll(req, res));
router.get('/:id', (req, res) => challanController.getById(req, res));
router.post('/', requireRole('ADMIN', 'SALES'), validate(createChallanDto), (req, res) => challanController.create(req, res));
router.put('/:id/confirm', requireRole('ADMIN', 'SALES'), (req, res) => challanController.confirm(req, res));
router.put('/:id/cancel', requireRole('ADMIN'), (req, res) => challanController.cancel(req, res));

export default router;
