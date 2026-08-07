import { Router } from 'express';
import { customerController } from './customer.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCustomerDto, updateCustomerDto, addFollowUpNoteDto } from './customer.dto';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', (req, res) => customerController.getAll(req, res));
router.get('/:id', (req, res) => customerController.getById(req, res));
router.post('/', requireRole('ADMIN', 'SALES'), validate(createCustomerDto), (req, res) => customerController.create(req, res));
router.put('/:id', requireRole('ADMIN', 'SALES'), validate(updateCustomerDto), (req, res) => customerController.update(req, res));
router.post('/:id/notes', requireRole('ADMIN', 'SALES'), validate(addFollowUpNoteDto), (req, res) => customerController.addNote(req, res));

export default router;
