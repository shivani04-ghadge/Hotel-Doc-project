import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEye, FaUserCircle, FaSearch, FaPhoneAlt, FaEnvelope } from "react-icons/fa";

const ViewGuestData = () => {
  const [guestData, setGuestData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      // Added ordering by newest first
      const q = query(collection(db, "guestForms"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setGuestData(list);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter logic for the search bar
  const filteredGuests = guestData.filter(guest => 
    (guest.names?.[0] || guest.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (guest.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (guest.room_no || "").includes(searchTerm)
  );

  return (
    <div className="admin-page-container">
      <style>{`
        .admin-page-container {
          background: #0f172a; min-height: 100vh; width: 100vw;
          padding: 40px 20px; box-sizing: border-box; font-family: 'Inter', sans-serif;
        }

        .admin-card {
          background: #1e293b; padding: 40px; border-radius: 24px;
          width: 100%; max-width: 1100px; margin: 0 auto; color: white;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.05);
          animation: fadeIn 0.5s ease-out;
        }

        .header-section {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 30px; flex-wrap: wrap; gap: 20px;
        }

        .search-box {
          position: relative; flex: 1; max-width: 400px;
        }

        .search-box input {
          width: 100%; background: #0f172a; border: 1px solid #334155;
          padding: 12px 16px 12px 40px; border-radius: 12px; color: white;
          outline: none; transition: 0.2s;
        }

        .search-box input:focus { border-color: #3b82f6; box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2); }

        .search-icon { position: absolute; left: 14px; top: 15px; color: #64748b; }

        .table-wrapper {
          overflow-x: auto; background: rgba(15, 23, 42, 0.3);
          border-radius: 16px; border: 1px solid #334155;
        }

        table { width: 100%; border-collapse: collapse; }

        th {
          background: #334155; padding: 16px; text-align: left;
          font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #cbd5e1;
        }

        td { padding: 16px; border-bottom: 1px solid #334155; font-size: 14px; }

        tr:last-child td { border-bottom: none; }
        tr:hover td { background: rgba(255, 255, 255, 0.03); }

        .guest-main-info { display: flex; align-items: center; gap: 12px; }
        .contact-item { display: flex; align-items: center; gap: 6px; color: #94a3b8; font-size: 12px; margin-top: 2px; }

        .room-pill {
          background: #3b82f6; color: white; padding: 4px 10px;
          border-radius: 6px; font-weight: 700; font-size: 12px;
        }

        .btn-view {
          background: #475569; color: white; border: none;
          padding: 8px 16px; border-radius: 8px; font-weight: 600;
          cursor: pointer; display: flex; align-items: center; gap: 6px; transition: 0.2s;
        }

        .btn-view:hover { background: #3b82f6; }

        .back-btn {
          display: flex; align-items: center; gap: 8px; background: transparent;
          color: #94a3b8; border: 1px solid #334155; padding: 10px 18px;
          border-radius: 10px; cursor: pointer; font-weight: 600;
        }

        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 768px) {
          .header-section { flex-direction: column; align-items: flex-start; }
          .search-box { max-width: 100%; }
        }
      `}</style>

      <div className="admin-card">
        <div className="header-section">
          <button className="back-btn" onClick={() => navigate("/admin-dashboard")}>
            <FaArrowLeft /> Dashboard
          </button>
          
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search by name, email or room..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <h2 style={{ marginBottom: '20px', letterSpacing: '-0.5px' }}>Guest Database</h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <div className="spinner-border" style={{ color: '#3b82f6' }}>Loading Records...</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Guest Profile</th>
                  <th>Communication</th>
                  <th>Room</th>
                  <th style={{ textAlign: "right" }}>Documentation</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length > 0 ? filteredGuests.map((guest) => (
                  <tr key={guest.id}>
                    <td>
                      <div className="guest-main-info">
                        <FaUserCircle size={24} style={{ color: "#64748b" }} />
                        <div>
                          <div style={{ fontWeight: '700' }}>{guest.names?.[0] || guest.name || "Unknown"}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>ID: {guest.id.slice(0,8)}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-item"><FaEnvelope size={10}/> {guest.email || 'N/A'}</div>
                      <div className="contact-item"><FaPhoneAlt size={10}/> {guest.phone || 'N/A'}</div>
                    </td>
                    <td><span className="room-pill">{guest.room_no || "—"}</span></td>
                    <td style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button 
                        className="btn-view"
                        onClick={() => navigate(`/view-docs/${guest.id}`)}
                      >
                        <FaEye /> Vault
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                      No matching guest records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewGuestData;