import createHttpError from 'http-errors';
import { Interaction } from '../models/interaction.js';
import { Job } from '../models/job.js';
import { User } from '../models/user.js';

export const applyForJob = async (req, res, next) => {
  const { jobId } = req.params;
  const { message } = req.body;
  const senderId = req.user._id;

  const job = await Job.findById(jobId);

  if (!job) {
    return next(createHttpError(404, 'Job not found'));
  }

  if (!job.employerId) {
    return next(createHttpError(400, 'Job has no employer'));
  }

  const employer = await User.findOne({
    _id: job.employerId,
    role: 'employer',
  });

  if (!employer) {
    return next(createHttpError(404, 'Employer not found'));
  }

  if (senderId.toString() === employer._id.toString()) {
    return next(createHttpError(400, 'Cannot apply to your own job'));
  }

  const existingApplication = await Interaction.findOne({
    senderId,
    jobId,
    type: 'application',
  });

  if (existingApplication) {
    return next(
      createHttpError(409, 'You have already applied for this job'),
    );
  }

  try {
    const interaction = await Interaction.create({
      senderId,
      receiverId: employer._id,
      jobId,
      type: 'application',
      message,
    });

    res.status(201).json({ interaction });
  } catch (error) {
    if (error.code === 11000) {
      return next(
        createHttpError(409, 'You have already applied for this job'),
      );
    }

    next(error);
  }
};

export const inviteToInterview = async (req, res, next) => {
  const { userId } = req.params;
  const { message, jobId } = req.body;
  const senderId = req.user._id;

  if (senderId.toString() === userId) {
    return next(createHttpError(400, 'Cannot invite yourself'));
  }

  const employee = await User.findOne({
    _id: userId,
    role: 'employee',
  });

  if (!employee) {
    return next(createHttpError(404, 'Employee not found'));
  }

  if (jobId) {
    const job = await Job.findOne({
      _id: jobId,
      employerId: senderId,
    });

    if (!job) {
      return next(createHttpError(404, 'Job not found'));
    }
  }

  const interaction = await Interaction.create({
    senderId,
    receiverId: employee._id,
    jobId: jobId || null,
    type: 'invitation',
    message,
  });

  res.status(201).json({ interaction });
};

export const getReceivedInteractions = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 12;
  const skip = (page - 1) * perPage;

  const filter = {
    receiverId: req.user._id,
  };

  const [totalInteractions, interactions] = await Promise.all([
    Interaction.countDocuments(filter),
    Interaction.find(filter)
      .populate(
        'senderId',
        'firstname lastname role position companyName location',
      )
      .populate('jobId', 'position company salary workFormat')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(perPage),
  ]);

  res.status(200).json({
    page,
    perPage,
    totalInteractions,
    totalPages: Math.ceil(totalInteractions / perPage),
    interactions,
  });
};

export const getSentInteractions = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.perPage) || 12;
  const skip = (page - 1) * perPage;

  const filter = {
    senderId: req.user._id,
  };

  const [totalInteractions, interactions] = await Promise.all([
    Interaction.countDocuments(filter),
    Interaction.find(filter)
      .populate(
        'receiverId',
        'firstname lastname role position companyName location',
      )
      .populate('jobId', 'position company salary workFormat')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(perPage),
  ]);

  res.status(200).json({
    page,
    perPage,
    totalInteractions,
    totalPages: Math.ceil(totalInteractions / perPage),
    interactions,
  });
};

export const getUnreadCount = async (req, res) => {
  const unreadCount = await Interaction.countDocuments({
    receiverId: req.user._id,
    isRead: false,
  });

  res.status(200).json({ unreadCount });
};

export const markAsRead = async (req, res, next) => {
  const { id } = req.params;

  const interaction = await Interaction.findOneAndUpdate(
    {
      _id: id,
      receiverId: req.user._id,
    },
    {
      $set: {
        isRead: true,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!interaction) {
    return next(createHttpError(404, 'Interaction not found'));
  }

  res.status(200).json({ interaction });
};

export const updateInteractionStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  const interaction = await Interaction.findOneAndUpdate(
    {
      _id: id,
      receiverId: req.user._id,
      status: 'pending',
    },
    {
      $set: {
        status,
        isRead: true,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!interaction) {
    const existingInteraction = await Interaction.findOne({
      _id: id,
      receiverId: req.user._id,
    });

    if (!existingInteraction) {
      return next(createHttpError(404, 'Interaction not found'));
    }

    return next(
      createHttpError(409, 'Interaction has already been processed'),
    );
  }

  res.status(200).json({ interaction });
};