const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticate, requireRole } = require('../middleware/auth');
const { sendEmail } = require('../services/email');

const router = express.Router();
const prisma = new PrismaClient();

router.use(authenticate, requireRole('ADMIN', 'REVIEWER'));

router.get('/applications', async (req, res) => {
  try {
    const { status, grantId } = req.query;
    const where = {};
    if (status) where.status = status;
    if (grantId) where.grantId = grantId;
    const apps = await prisma.application.findMany({
      where,
      include: { user: { select: { fullName: true, email: true } }, grant: true },
      orderBy: { submittedAt: 'desc' }
    });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const [total, submitted, underReview, approved, rejected, totalGrants] = await Promise.all([
      prisma.application.count(),
      prisma.application.count({ where: { status: 'SUBMITTED' } }),
      prisma.application.count({ where: { status: 'UNDER_REVIEW' } }),
      prisma.application.count({ where: { status: 'APPROVED' } }),
      prisma.application.count({ where: { status: 'REJECTED' } }),
      prisma.grant.count({ where: { status: 'OPEN' } })
    ]);
    res.json({ total, submitted, underReview, approved, rejected, totalGrants });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.post('/applications/:id/review', requireRole('ADMIN', 'REVIEWER'), async (req, res) => {
  try {
    const { decision, notes } = req.body;
    const app = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { grant: true, user: true }
    });
    if (!app) return res.status(404).json({ error: 'Not found' });
    const statusMap = { APPROVED: 'APPROVED', REJECTED: 'REJECTED', MORE_INFO: 'UNDER_REVIEW' };
    await prisma.application.update({
      where: { id: req.params.id },
      data: { status: statusMap[decision] }
    });
    await prisma.review.create({
      data: { applicationId: req.params.id, reviewerId: req.user.id, decision, notes }
    });
    await sendEmail(app.user.email, 'statusUpdate', app.user.fullName, app.grant.title, statusMap[decision], notes);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

router.patch('/users/:id/role', requireRole('ADMIN'), async (req, res) => {
  try {
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { role: req.body.role } });
    res.json({ id: user.id, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update role' });
  }
});

module.exports = router;
