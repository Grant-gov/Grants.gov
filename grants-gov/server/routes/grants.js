const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const { category, status = 'OPEN', search } = req.query;
    const where = { status: status };
    if (category) where.category = category;
    if (search) where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
    const grants = await prisma.grant.findMany({ where, orderBy: { deadline: 'asc' } });
    res.json(grants);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch grants' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const grant = await prisma.grant.findUnique({ where: { id: req.params.id } });
    if (!grant) return res.status(404).json({ error: 'Grant not found' });
    res.json(grant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch grant' });
  }
});

router.post('/', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const { title, description, amount, deadline, category, eligibility } = req.body;
    const grant = await prisma.grant.create({
      data: { title, description, amount: parseFloat(amount), deadline: new Date(deadline), category, eligibility }
    });
    res.status(201).json(grant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create grant' });
  }
});

router.patch('/:id', authenticate, requireRole('ADMIN'), async (req, res) => {
  try {
    const grant = await prisma.grant.update({ where: { id: req.params.id }, data: req.body });
    res.json(grant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update grant' });
  }
});

module.exports = router;
