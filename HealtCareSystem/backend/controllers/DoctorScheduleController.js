const DoctorSchedule = require('../models/DoctorSchedule');

// Helper to normalize a date to midnight (use as start of 7-day window)
function normalizeWeekStart(date) {
  const d = new Date(date);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  return start;
}

exports.getSchedule = async (req, res) => {
  try {
    const { email, weekStart } = req.query;
    if (!email) return res.status(400).json({ message: 'email is required' });

  const ws = weekStart ? normalizeWeekStart(new Date(weekStart)) : normalizeWeekStart(new Date());
    const schedule = await DoctorSchedule.findOne({ doctorEmail: email, weekStart: ws });
    if (!schedule) {
      // Return empty entries rather than a 404 so clients can treat "no schedule yet" as normal
      return res.status(200).json({ doctorEmail: email, weekStart: ws, entries: [] });
    }
    return res.json(schedule);
  } catch (err) {
    console.error('Error getting schedule', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.createOrUpdateSchedule = async (req, res) => {
  try {
    const { email, weekStart, entries } = req.body;
    if (!email || !weekStart || !entries) return res.status(400).json({ message: 'email, weekStart and entries are required' });

    // Normalize weekStart to midnight local date
    const ws = normalizeWeekStart(new Date(weekStart));

    const payload = {
      doctorEmail: email,
      weekStart: ws,
      entries,
      lastUpdatedBy: req.user ? req.user.id : undefined,
      doctorId: req.user ? req.user.id : undefined,
      createdBy: req.user ? req.user.id : undefined
    };

    // Delete existing schedule for this doctor+weekStart (if any), then insert a fresh document.
    // This implements the delete-and-insert semantics requested so updates produce a new document.
    try {
      await DoctorSchedule.findOneAndDelete({ doctorEmail: email, weekStart: ws });
    } catch (delErr) {
      // Log and continue; we'll still try to create the new schedule
      console.warn('Warning: failed to delete existing schedule before insert', delErr);
    }

    const newSchedule = new DoctorSchedule(payload);
    const saved = await newSchedule.save();

    return res.status(201).json({ message: 'Schedule replaced', data: saved });
  } catch (err) {
    console.error('Error creating/updating schedule', err);
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Schedule already exists for this week' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};
