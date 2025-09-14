import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { format } from 'date-fns';

const CreateRehearsal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    programId: '1',
    title: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    subjectMatter: '',
    attendeeIds: []
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'director') {
      navigate('/dashboard');
      return;
    }
    fetchUsers();
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.filter(u => u.role === 'participant' || u.role === 'crew'));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleAttendeeChange = (userId) => {
    const updatedAttendees = formData.attendeeIds.includes(userId)
      ? formData.attendeeIds.filter(id => id !== userId)
      : [...formData.attendeeIds, userId];

    setFormData({
      ...formData,
      attendeeIds: updatedAttendees
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/rehearsals', formData);
      navigate('/rehearsals');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create rehearsal');
    } finally {
      setLoading(false);
    }
  };

  const today = format(new Date(), 'yyyy-MM-dd');

  return (
    <div>
      <h1>Schedule New Rehearsal</h1>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., Act 1 Scene 1 Rehearsal"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              rows="3"
              placeholder="Additional details about this rehearsal..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="form-input"
                min={today}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Start Time *</label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Time *</label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="form-input"
              placeholder="Rehearsal room, theater, studio..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Subject Matter</label>
            <textarea
              name="subjectMatter"
              value={formData.subjectMatter}
              onChange={handleChange}
              className="form-textarea"
              rows="2"
              placeholder="What will be worked on? e.g., Act 1 Scene 1, songs 1-3, blocking for opening number..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Required Attendees</label>
            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '6px', padding: '12px' }}>
              {users.length === 0 ? (
                <p>No participants available</p>
              ) : (
                users.map(user => (
                  <label key={user.id} style={{ display: 'block', marginBottom: '8px' }}>
                    <input
                      type="checkbox"
                      checked={formData.attendeeIds.includes(user.id)}
                      onChange={() => handleAttendeeChange(user.id)}
                      style={{ marginRight: '8px' }}
                    />
                    {user.firstName} {user.lastName} ({user.role})
                  </label>
                ))
              )}
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/rehearsals')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Rehearsal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRehearsal;