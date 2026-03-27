import React from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { FaBed, FaUserCheck, FaSignOutAlt, FaPowerOff } from "react-icons/fa";

const UserDashboard = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      try {
        await signOut(auth);
        navigate("/login"); 
      } catch (error) {
        console.error("Logout failed:", error);
      }
    }
  };

  return (
    <div className="employee-container">
      <div className="employee-card">
        {/* Welcome Header */}
        <header className="welcome-section">
          <span className="badge">Staff Operations Hub</span>
          <h2>Welcome, {user?.email?.split('@')[0] || "Employee"}</h2>
          <p className="date-text">
            {new Date().toLocaleDateString('en-GB', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long' 
            })}
          </p>
        </header>

        {/* Action Grid */}
        <main className="action-grid">
          {/* Action 1: New Registration */}
          <div className="action-item" onClick={() => navigate("/form")} role="button" tabIndex="0">
            <div className="icon-circle" style={{ background: '#eff6ff', color: '#3b82f6' }}>
                <FaBed />
            </div>
            <h3>Room Booking</h3>
            <p>Check-in a new guest and collect identity details.</p>
          </div>

          {/* Action 2: Verification List */}
          <div className="action-item" onClick={() => navigate("/verify")} role="button" tabIndex="0">
            <div className="icon-circle" style={{ background: '#ecfdf5', color: '#10b981' }}>
                <FaUserCheck />
            </div>
            <h3>Verify Documents</h3>
            <p>Review and confirm uploaded guest IDs and photos.</p>
          </div>

          {/* Action 3: Shift End */}
          <div className="action-item" onClick={() => navigate("/employee-final-day")} role="button" tabIndex="0">
            <div className="icon-circle" style={{ background: '#fffbeb', color: '#f59e0b' }}>
                <FaSignOutAlt />
            </div>
            <h3>Shift End Report</h3>
            <p>Submit your final register photo and sign out for the day.</p>
          </div>
        </main>

        {/* Logout Footer */}
        <footer className="footer-section">
            <button className="logout-btn" onClick={handleLogout}>
                <FaPowerOff style={{ marginRight: '8px' }} /> Logout from System
            </button>
        </footer>
      </div>

      <style>{`
        .employee-container {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: center;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          margin: 0;
          padding: 20px;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
        }

        .employee-card {
          background: #ffffff;
          width: 100%;
          max-width: 900px;
          padding: 50px 40px;
          border-radius: 32px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
          border: 1px solid #ffffff;
        }

        .welcome-section {
          text-align: center;
          margin-bottom: 50px;
        }

        .badge {
          display: inline-block;
          background: #f1f5f9;
          color: #475569;
          padding: 6px 16px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 15px;
        }

        .welcome-section h2 {
          color: #1e293b;
          font-size: 38px;
          margin: 0;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .date-text {
          color: #64748b;
          margin-top: 10px;
          font-size: 16px;
          font-weight: 500;
        }

        .action-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 25px;
          margin-bottom: 50px;
        }

        .action-item {
          background: #f8fafc;
          padding: 40px 25px;
          border-radius: 24px;
          border: 1px solid #f1f5f9;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          text-align: center;
          outline: none;
        }

        .action-item:hover, .action-item:focus {
          transform: translateY(-8px);
          border-color: #cbd5e1;
          background: #ffffff;
          box-shadow: 0 15px 30px rgba(0,0,0,0.06);
        }

        .icon-circle {
          width: 70px;
          height: 70px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin: 0 auto 25px;
        }

        .action-item h3 {
          color: #1e293b;
          margin-bottom: 12px;
          font-size: 20px;
          font-weight: 700;
        }

        .action-item p {
          color: #64748b;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }

        .footer-section {
          text-align: center;
          border-top: 1px solid #f1f5f9;
          padding-top: 35px;
        }

        .logout-btn {
          background: #ffffff;
          border: 2px solid #fee2e2;
          color: #ef4444;
          padding: 12px 30px;
          border-radius: 16px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
        }

        .logout-btn:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
        }

        @media (max-width: 600px) {
          .welcome-section h2 { font-size: 28px; }
          .employee-card { padding: 30px 20px; }
          .action-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default UserDashboard;