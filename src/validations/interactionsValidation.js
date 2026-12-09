import { Joi, Segments } from 'celebrate';
import { InteractionStatus } from '../constants/interactionConstants.js';

const objectIdSchema = Joi.string().hex().length(24);

const messageSchema = Joi.string().trim().min(1).max(2000).required();

export const applyForJobSchema = {
  [Segments.PARAMS]: Joi.object({
    jobId: objectIdSchema.required(),
  }),
  [Segments.BODY]: Joi.object({
    message: messageSchema,
  }),
};

export const inviteToInterviewSchema = {
  [Segments.PARAMS]: Joi.object({
    userId: objectIdSchema.required(),
  }),
  [Segments.BODY]: Joi.object({
    message: messageSchema,
    jobId: objectIdSchema.optional(),
  }),
};

export const getInteractionsSchema = {
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    perPage: Joi.number().integer().min(1).max(100).default(12),
  }),
};

export const interactionIdSchema = {
  [Segments.PARAMS]: Joi.object({
    id: objectIdSchema.required(),
  }),
};

export const updateInteractionStatusSchema = {
  [Segments.PARAMS]: Joi.object({
    id: objectIdSchema.required(),
  }),
  [Segments.BODY]: Joi.object({
    status: Joi.string()
      .valid(...InteractionStatus.filter((status) => status !== 'pending'))
      .required(),
  }),
};