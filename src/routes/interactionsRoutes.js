import { Router } from 'express';
import { celebrate } from 'celebrate';

import {
  applyForJob,
  inviteToInterview,
  getReceivedInteractions,
  getSentInteractions,
  getUnreadCount,
  markAsRead,
  updateInteractionStatus,
} from '../controllers/interactions.js';

import {
  applyForJobSchema,
  inviteToInterviewSchema,
  getInteractionsSchema,
  interactionIdSchema,
  updateInteractionStatusSchema,
} from '../validations/interactionsValidation.js';

import { authenticate } from '../middleware/authenticate.js';
import { checkRole } from '../middleware/checkRole.js';

const interactionsRouter = Router();

interactionsRouter.post(
  '/interactions/apply/:jobId',
  authenticate,
  checkRole('employee'),
  celebrate(applyForJobSchema),
  applyForJob,
);

interactionsRouter.post(
  '/interactions/invite/:userId',
  authenticate,
  checkRole('employer'),
  celebrate(inviteToInterviewSchema),
  inviteToInterview,
);

interactionsRouter.get(
  '/interactions/received',
  authenticate,
  celebrate(getInteractionsSchema),
  getReceivedInteractions,
);

interactionsRouter.get(
  '/interactions/sent',
  authenticate,
  celebrate(getInteractionsSchema),
  getSentInteractions,
);

interactionsRouter.get(
  '/interactions/unread-count',
  authenticate,
  getUnreadCount,
);

interactionsRouter.patch(
  '/interactions/:id/read',
  authenticate,
  celebrate(interactionIdSchema),
  markAsRead,
);

interactionsRouter.patch(
  '/interactions/:id/status',
  authenticate,
  celebrate(updateInteractionStatusSchema),
  updateInteractionStatus,
);

export default interactionsRouter;