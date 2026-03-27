import React, { useEffect, useState } from "react";
import { db, auth } from "../firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaSignOutAlt, FaArrowLeft, FaCheckCircle, FaUserClock } from "react-icons/fa";

const VerifyPage = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    // Added orderBy so the newest check-ins appear at the top
    const q = query(
      collection(db, "guestForms"),
      where("employeeId", "==", user.uid),
      where("isVerified", "==", false),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const guestList = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setGuests(guestList);
      setLoading(false);
    }, (error) => {
      console.error("Snapshot error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, navigate]);

  return (
    <div className="verify-page-wrapper">
      <style>{`
        .verify-page-wrapper {
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          min-height: 100vh; width: 100vw; padding: 40px 20px;
          box-sizing: border-box; font-family: 'Inter', sans-serif; color: #1e293b;
        }

        .container-box { max-width: 1000px; margin: 0 auto; }

        .back-btn {
          display: flex; align-items: center; gap: 10px; background: #ffffff;
          color: #64748b; border: 1px solid #e2e8f0; padding: 12px 20px;
          border-radius: 14px; cursor: pointer; margin-bottom: 24px;
          font-weight: 700; transition: 0.2s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        }

        .back-btn:hover { 
          background: #f8fafc; color: #1e293b; transform: translateX(-3px);
        }

        .verify-card {
          background: #ffffff; padding: 40px; border-radius: 32px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05); border: 1px solid #ffffff;
        }

        .header-section {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 35px; border-bottom: 2px solid #f1f5f9; padding-bottom: 25px;
        }

        .title-group h2 { margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -1px; }

        .counter-badge {
          background: #fff1f2; color: #e11d48; padding: 6px 14px;
          border-radius: 12px; font-size: 13px; font-weight: 700;
          margin-top: 8px; display: inline-flex; align-items: center; gap: 8px;
        }

        .verify-table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
        
        .verify-table th {
          text-align: left; padding: 12px 20px; color: #94a3b8;
          font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 800;
        }

        .verify-table td { padding: 20px; background: #f8fafc; vertical-align: middle; }

        .verify-table tr td:first-child { border-radius: 16px 0 0 16px; }
        .verify-table tr td:last-child { border-radius: 0 16px 16px 0; }
        .verify-table tr:hover td { background: #f1f5f9; }
        
        .guest-name { font-weight: 700; color: #1e293b; display: block; font-size: 16px; }
        .guest-email { font-size: 13px; color: #64748b; display: block; }

        .status-pill {
          font-size: 10px; padding: 5px 12px; border-radius: 8px;
          font-weight: 800; text-transform: uppercase;
        }
        .status-pending { background: #fef3c7; color: #b45309; }
        .status-ready { background: #dcfce7; color: #15803d; }

        .room-badge {
          background: #4f46e5; color: white; padding: 4px 10px;
          border-radius: 8px; font-weight: 800; font-size: 13px;
        }

        .actions { display: flex; gap: 12px; justify-content: flex-end; }

        .btn-action {
          padding: 10px 18px; border-radius: 12px; border: none;
          cursor: pointer; font-weight: 700; font-size: 13px;
          display: flex; align-items: center; gap: 8px; transition: 0.3s;
        }

        .btn-edit { background: #ffffff; color: #4f46e5; border: 1px solid #e2e8f0; }
        .btn-edit:hover { background: #f1f5f9; transform: translateY(-2px); }

        .btn-checkout { background: #10b981; color: white; }
        .btn-checkout:hover { background: #059669; transform: translateY(-2px); }

        .empty-state {
          text-align: center; padding: 60px 0; background: #f8fafc;
          border-radius: 24px; border: 2px dashed #e2e8f0;
        }

        @media (max-width: 768px) {
          .verify-table thead { display: none; }
          .verify-table tr { display: block; margin-bottom: 20px; }
          .verify-table td { display: block; text-align: left; border-radius: 16px !important; margin-bottom: 2px; }
          .actions { justify-content: flex-start; margin-top: 10px; }
        }
      `}</style>

      <div className="container-box">
        <button className="back-btn" onClick={() => navigate("/user-dashboard")}>
          <FaArrowLeft /> Dashboard
        </button>

        <div className="verify-card">
          <div className="header-section">
            <div className="title-group">
              <h2>Verification Queue</h2>
              <div className="counter-badge">
                <FaUserClock /> {guests.length} {guests.length === 1 ? 'Guest' : 'Guests'} Pending
              </div>
            </div>
          </div>

          {loading ? (
            <div className="empty-state"><p>Loading records...</p></div>
          ) : (
            <table className="verify-table">
              <thead>
                <tr>
                  <th>Guest Information</th>
                  <th>Room</th>
                  <th>Documentation</th>
                  <th style={{ textAlign: 'right' }}>Management</th>
                </tr>
              </thead>
              <tbody>
                {guests.length > 0 ? (
                  guests.map((guest) => {
                    const hasDocs = guest.aadhaarPath || guest.photoPath || guest.panPath || guest.licensePath;
                    return (
                      <tr key={guest.id}>
                        <td>
                          <span className="guest-name">{guest.names?.[0] || "Unnamed Guest"}</span>
                          <span className="guest-email">{guest.email || "No email provided"}</span>
                        </td>
                        <td><span className="room-badge">{guest.room_no || "N/A"}</span></td>
                        <td>
                          {hasDocs ? (
                            <span className="status-pill status-ready">Ready</span>
                          ) : (
                            <span className="status-pill status-pending">Missing Docs</span>
                          )}
                        </td>
                        <td className="actions">
                          <button 
                            className="btn-action btn-edit" 
                            onClick={() => navigate(`/edit-form/${guest.id}`)}
                          >
                            <FaEdit /> Edit
                          </button>
                          <button 
                            className="btn-action btn-checkout" 
                            onClick={() => navigate(`/process-out/${guest.id}`)}
                          >
                            Checkout <FaSignOutAlt />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4">
                      <div className="empty-state">
                        <FaCheckCircle style={{ fontSize: '48px', color: '#10b981', marginBottom: '20px' }} />
                        <p style={{ color: '#64748b', fontWeight: '600' }}>All caught up! No pending guests.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyPage;