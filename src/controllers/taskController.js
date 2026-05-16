import { getNextTaskForUser, completeTask } from '../services/taskMatcherService.js';

export const nextTask = async (req, res) => {
  const task = await getNextTaskForUser(req.user._id);
  if (!task) return res.json({ task: null });
  res.json({ task });
};

export const markComplete = async (req, res) => {
  const imp = await completeTask({
    campaignId: req.params.campaignId,
    viewerUserId: req.user._id,
  });
  res.json({ ok: !!imp });
};
