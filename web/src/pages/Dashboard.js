import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user } = useAuth();
  const [upcomingRehearsals, setUpcomingRehearsals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUpcomingRehearsals();
  }, []);

  const fetchUpcomingRehearsals = async () => {
    try {
      const response = await api.get('/rehearsals');
      const today = new Date();
      const upcoming = response.data
        .filter(rehearsal => new Date(rehearsal.date) >= today)
        .slice(0, 5);
      setUpcomingRehearsals(upcoming);
    } catch (error) {
      setError('Failed to load upcoming rehearsals');
      console.error('Error fetching rehearsals:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'status-badge status-';
    return baseClass + (status || 'called');
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="card">
        <h1>Welcome back, {user.firstName}!</h1>
        <p>Role: <strong>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</strong></p>
      </div>

      {user.role === 'director' && (
        <div className="card">
          <h2>Director Actions</h2>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/rehearsals/create" className="btn btn-primary">
              Schedule New Rehearsal
            </Link>
            <Link to="/rehearsals" className="btn btn-secondary">
              Manage Rehearsals
            </Link>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Upcoming Rehearsals</h2>

        {error && <div className="error">{error}</div>}

        {upcomingRehearsals.length === 0 ? (
          <p>No upcoming rehearsals scheduled.</p>
        ) : (
          <div>
            {upcomingRehearsals.map(rehearsal => (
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
                  <div>
                    <span className={getStatusBadgeClass(rehearsal.attendanceStatus)}>
                      {rehearsal.attendanceStatus}
                    </span>
                  </div>
                )}
              </div>
            ))}

            <Link to="/rehearsals" className="btn btn-primary">
              View All Rehearsals
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;