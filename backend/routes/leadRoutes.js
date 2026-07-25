const express = require('express');
const { body } = require('express-validator');
const {
  createLead,
  getLeads,
  updateLeadStatus,
  deleteLead,
} = require('../controllers/leadController');

const router = express.Router();

const leadValidationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('budgetRange')
    .notEmpty()
    .withMessage('Budget range is required')
    .isIn(['under-1k', '1k-5k', '5k-10k', '10k-25k', '25k-plus'])
    .withMessage('Please select a valid budget range'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

router.post('/', leadValidationRules, createLead);
router.get('/', getLeads);
router.patch('/:id/status', updateLeadStatus);
router.delete('/:id', deleteLead);

module.exports = router;
