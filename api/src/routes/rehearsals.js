const express = require('express');
const db = require('../models/database');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, authorize(['director']), async (req, res) => {
  try {
    const { programId, title, description, date, startTime, endTime, location, subjectMatter, attendeeIds } = req.body;

    if (!programId || !title || !date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Required fields: programId, title, date, startTime, endTime' });
    }

    const programResult = await db.query('SELECT * FROM programs WHERE id = $1 AND director_id = $2', [programId, req.user.id]);
    if (programResult.rows.length === 0) {
      return res.status(403).json({ error: 'You can only create rehearsals for programs you direct' });
    }

    const result = await db.query(
      'INSERT INTO rehearsals (program_id, title, description, date, start_time, end_time, location, subject_matter, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [programId, title, description, date, startTime, endTime, location, subjectMatter, req.user.id]
    );

    const rehearsal = result.rows[0];

    if (attendeeIds && attendeeIds.length > 0) {
      for (const userId of attendeeIds) {
        await db.query(
          'INSERT INTO rehearsal_attendance (rehearsal_id, user_id, status) VALUES ($1, $2, $3)',
          [rehearsal.id, userId, 'called']
        );
      }
    }

    res.status(201).json({
      id: rehearsal.id,
      programId: rehearsal.program_id,
      title: rehearsal.title,
      description: rehearsal.description,
      date: rehearsal.date,
      startTime: rehearsal.start_time,
      endTime: rehearsal.end_time,
      location: rehearsal.location,
      subjectMatter: rehearsal.subject_matter,
      createdAt: rehearsal.created_at
    });
  } catch (error) {
    console.error('Create rehearsal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    let query;
    let params = [req.user.id];

    if (req.user.role === 'director') {
      query = `
        SELECT r.*, p.name as program_name
        FROM rehearsals r
        JOIN programs p ON r.program_id = p.id
        WHERE p.director_id = $1
        ORDER BY r.date, r.start_time
      `;
    } else {
      query = `
        SELECT r.*, p.name as program_name, ra.status as attendance_status
        FROM rehearsals r
        JOIN programs p ON r.program_id = p.id
        JOIN rehearsal_attendance ra ON r.id = ra.rehearsal_id
        WHERE ra.user_id = $1
        ORDER BY r.date, r.start_time
      `;
    }

    const result = await db.query(query, params);

    const rehearsals = result.rows.map(row => ({
      id: row.id,
      programId: row.program_id,
      programName: row.program_name,
      title: row.title,
      description: row.description,
      date: row.date,
      startTime: row.start_time,
      endTime: row.end_time,
      location: row.location,
      subjectMatter: row.subject_matter,
      attendanceStatus: row.attendance_status || null
    }));

    res.json(rehearsals);
  } catch (error) {
    console.error('Get rehearsals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id/attendance', authenticate, async (req, res) => {
  try {
    const rehearsalId = req.params.id;

    const rehearsalResult = await db.query(
      'SELECT r.*, p.director_id FROM rehearsals r JOIN programs p ON r.program_id = p.id WHERE r.id = $1',
      [rehearsalId]
    );

    if (rehearsalResult.rows.length === 0) {
      return res.status(404).json({ error: 'Rehearsal not found' });
    }

    const rehearsal = rehearsalResult.rows[0];

    if (req.user.role !== 'director' || rehearsal.director_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await db.query(`
      SELECT ra.*, u.first_name, u.last_name, u.email
      FROM rehearsal_attendance ra
      JOIN users u ON ra.user_id = u.id
      WHERE ra.rehearsal_id = $1
      ORDER BY u.last_name, u.first_name
    `, [rehearsalId]);

    const attendance = result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      status: row.status,
      notes: row.notes
    }));

    res.json(attendance);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id/attendance/:userId', authenticate, async (req, res) => {
  try {
    const { id: rehearsalId, userId } = req.params;
    const { status, notes } = req.body;

    if (req.user.id !== parseInt(userId) && req.user.role !== 'director') {
      return res.status(403).json({ error: 'You can only update your own attendance' });
    }

    if (!['called', 'confirmed', 'conflict', 'absent'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await db.query(
      'UPDATE rehearsal_attendance SET status = $1, notes = $2, updated_at = CURRENT_TIMESTAMP WHERE rehearsal_id = $3 AND user_id = $4 RETURNING *',
      [status, notes, rehearsalId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json({
      id: result.rows[0].id,
      status: result.rows[0].status,
      notes: result.rows[0].notes
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;