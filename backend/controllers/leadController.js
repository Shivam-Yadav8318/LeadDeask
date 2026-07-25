const { validationResult } = require('express-validator');
const Lead = require('../models/Lead');

// @desc    Create a new lead (public)
// @route   POST /api/leads
// @access  Public
exports.createLead = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  try {
    const { name, email, budgetRange, message } = req.body;
    const lead = await Lead.create({ name, email, budgetRange, message });
    return res.status(201).json({
      success: true,
      message: 'Thank you! Your submission has been received.',
      data: lead,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    console.error('createLead error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Get all leads with optional search & status filter (admin)
// @route   GET /api/leads
// @access  Admin
exports.getLeads = async (req, res) => {
  try {
    const { search = '', status = '', sort = '-createdAt' } = req.query;

    const query = {};
    if (status && ['New', 'Contacted', 'Closed'].includes(status)) {
      query.status = status;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
      ];
    }

    const leads = await Lead.find(query).sort(sort);
    const counts = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const statusCounts = { New: 0, Contacted: 0, Closed: 0 };
    counts.forEach((c) => {
      statusCounts[c._id] = c.count;
    });

    return res.status(200).json({
      success: true,
      count: leads.length,
      statusCounts,
      data: leads,
    });
  } catch (error) {
    console.error('getLeads error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Update lead status (admin)
// @route   PATCH /api/leads/:id/status
// @access  Admin
exports.updateLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['New', 'Contacted', 'Closed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const lead = await Lead.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    return res.status(200).json({ success: true, data: lead });
  } catch (error) {
    console.error('updateLeadStatus error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Delete a lead (admin)
// @route   DELETE /api/leads/:id
// @access  Admin
exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    return res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('deleteLead error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};
