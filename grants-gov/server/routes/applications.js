const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');
const { sendEmail } = require('../services/email');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/my', authenticate, async (req, res) => {
  try {
    const apps = await prisma.application.findMany({
      where: { userId: req.user.id },
      include: { grant: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const app = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { grant: true, documents: true, reviews: { include: { reviewer: true } } }
    });
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (app.userId !== req.user.id && !['ADMIN','REVIEWER'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { grantId, projectTitle, projectSummary, requestedAmount, organizationName, ein, contactName, contactEmail, contactPhone } = req.body;
    const grant = await prisma.grant.findUnique({ where: { id: grantId } });
    if (!grant || grant.status !== 'OPEN') return res.status(400).json({ error: 'Grant not available' });
    const app = await prisma.application.create({
      data: { userId: req.user.id, grantId, projectTitle, projectSummary, requestedAmount: parseFloat(requestedAmount), organizationName, ein, contactName, contactEmail, contactPhone }
    });
    res.status(201).json(app);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create application' });
  }
});

router.patch('/:id', authenticate, async (req, res) => {
  try {
    const app = await prisma.application.findUnique({ where: { id: req.params.id } });
    if (!app) return res.status(404).json({ error: 'Not found' });
    if (app.userId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    if (app.status !== 'DRAFT') return res.status(400).json({ error: 'Only draft applications can be edited' });
    const updated = await prisma.application.update({ where: { id: req.params.id }, data: req.body });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const app = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { grant: true }
    });
    if (!app) return res.status(404).json({ error: 'Not found' });
    if (app.userId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    if (app.status !== 'DRAFT') return res.status(400).json({ error: 'Already submitted' });
    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: { status: 'SUBMITTED', submittedAt: new Date() }
    });
    const refNum = `GFA-${new Date().getFullYear()}-${app.id.slice(-6).toUpperCase()}`;
    await sendEmail(req.user.email, 'submitted', req.user.fullName, app.grant.title, refNum);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit application' });
  }
});

module.exports = router;
