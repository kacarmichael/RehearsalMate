import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { format } from 'date-fns';

const RehearsalList = () => {
  const { user } = useAuth();
  const [rehearsals, setRehearsals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRehearsals();
  }, []);

  const fetchRehearsals = async () => {
    try {
      const response = await api.get('/rehearsals');
      setRehearsals(response.data);
    } catch (error) {
      setError('Failed to load rehearsals');
      console.error('Error fetching rehearsals:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAttendanceStatus = async (rehearsalId, status) => {
    try {
      await api.put(`/rehearsals/${rehearsalId}/attendance/${user.id}`, { status });
      fetchRehearsals();
    } catch (error) {
      console.error('Error updating attendance:', error);
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'status-badge status-';
    return baseClass + (status || 'called');
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Rehearsals</h1>
        {user.role === 'director' && (
          <Link to="/rehearsals/create" className="btn btn-primary">
            Schedule New Rehearsal
          </Link>
        )}
      </div>

      {error && <div className="error card">{error}</div>}

      {rehearsals.length === 0 ? (
        <div className="card">
          <p>No rehearsals found.</p>
        </div>
      ) : (
        <div>
          {rehearsals.map(rehearsal => (
            <div key={rehearsal.id} className="card rehearsal-card">
              <div className="rehearsal-title">{rehearsal.title}</div>

              <div className="rehearsal-details">
                <div className="rehearsal-detail">
                  <strong>Date:</strong> {format(new Date(rehearsal.date), 'MMMM d, yyyy')}
                </div>
                <div className="rehearsal-detail">
                  <strong>Time:</strong> {rehearsal.startTime} - {rehearsal.endTime}
                </div>
                {rehearsal.location && (
                  <div className="rehearsal-detail">
                    <strong>Location:</strong> {rehearsal.location}
                  </div>
                )}
                {rehearsal.programName && (
                  <div className="rehearsal-detail">
                    <strong>Program:</strong> {rehearsal.programName}
                  </div>
                )}
              </div>

              {rehearsal.description && (
                <p style={{ marginBottom: '16px', color: '#666' }}>
                  {rehearsal.description}
                </p>
              )}

              {rehearsal.subjectMatter && (
                <div style={{ marginBottom: '16px' }}>
                  <strong>Subject Matter:</strong> {rehearsal.subjectMatter}
                </div>
              )}

              {user.role === 'participant' && rehearsal.attendanceStatus && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px' }}>
                  <span>Your Status:</span>
                  <span className={getStatusBadgeClass(rehearsal.attendanceStatus)}>
                    {rehearsal.attendanceStatus}
                  </span>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => updateAttendanceStatus(rehearsal.id, 'confirmed')}
                      className="btn btn-success"
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => updateAttendanceStatus(rehearsal.id, 'conflict')}
                      className="btn btn-warning"
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                    >
                      Mark Conflict
                    </button>
                  </div>
                </div>
              )}

              {user.role === 'director' && (
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #eee' }}>
                  <Link
                    to={`/rehearsals/${rehearsal.id}/attendance`}
                    className="btn btn-secondary"
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    View Attendance
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RehearsalList;