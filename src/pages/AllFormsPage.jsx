import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, getDocs, query, orderBy, limit, startAfter, deleteDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSearch, FaFileAlt, FaTrash, FaUserFriends, FaPhoneAlt, FaMapMarkerAlt, FaGlobe, FaClock, FaChevronRight } from "react-icons/fa";

const AllFormsPage = () => {
  const [guests, setGuests] = useState([]);
  const [lastVisible, setLastVisible] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [hasMore, setHasMore] = useState(true);
  const navigate = useNavigate();

  const PAGE_SIZE = 10;

  const fetchGuests = async (isNext = false) => {
    if (loading) return;
    setLoading(true);
    try {
      let q = query(collection(db, "guestForms"), orderBy("createdAt", "desc"), limit(PAGE_SIZE));
      if (isNext && lastVisible) {
        q = query(collection(db, "guestForms"), orderBy("createdAt", "desc"), startAfter(lastVisible), limit(PAGE_SIZE));
      }
      const snapshot = await getDocs(q);
      const fetchedGuests = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      if (isNext) setGuests(prev => [...prev, ...fetchedGuests]);
      else setGuests(fetchedGuests);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGuests(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Permanently delete this record?")) {
      await deleteDoc(doc(db, "guestForms", id));
      setGuests(guests.filter(g => g.id !== id));
    }
  };

  const filteredGuests = guests.filter(guest => 
    guest.names?.some(n => n.toLowerCase().includes(searchTerm.toLowerCase())) ||
    guest.room_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-page-wrapper">
      <div className="admin-page-container">
        <div className="content-layout">
          
          <div className="admin-header">
            <div className="header-left">
              <button className="back-nav" onClick={() => navigate("/admin-dashboard")}>
                <FaArrowLeft /> Dashboard
              </button>
              <h1>Guest Database</h1>
            </div>
            <div className="search-wrapper">
              <FaSearch className="s-icon" />
              <input 
                type="text" 
                placeholder="Search name or room..." 
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="table-card">
            <table className="guest-table">
              <thead>
                <tr>
                  <th>Room & Reg</th>
                  <th>Guest Details</th>
                  <th>Contact</th>
                  <th>Timing (IN/OUT)</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.map((guest) => (
                  <tr key={guest.id}>
                    <td data-label="Room/Reg">
                      <span className="room-badge">{guest.room_no || "??"}</span>
                      <div className="reg-sub">#{guest.register_no || "N/A"}</div>
                      <div className="purpose-tag">{guest.purpose_of_visit}</div>
                    </td>

                    <td data-label="Guests">
                      <div className="names"><FaUserFriends /> {guest.names?.join(", ")}</div>
                      <small className="meta">Ages: {guest.ages?.join(", ")}</small>
                      <div className="nationality-tag"><FaGlobe size={10}/> {guest.nationality || "Indian"}</div>
                    </td>

                    <td data-label="Contact">
                      <div className="contact-info">
                        <div className="phone-row"><FaPhoneAlt size={10}/> {guest.phoneNumbers?.join(", ")}</div>
                        <div className="email-sub">{guest.email}</div>
                        <div className="address-sub"><FaMapMarkerAlt size={10}/> {guest.address}</div>
                      </div>
                    </td>

                  <td data-label="Timing">
                    <div className="time-info">
                      <div className="check-in">
                        <small>CHECK-IN</small>
                        <span>{guest.checkInDate} | {guest.checkInTime}</span>
                      </div>
                      
                      {guest.status === "Checked Out" ? (
                        <div className="check-out-tag">
                          <small>CHECK-OUT</small>
                          <span><FaClock size={10}/> {guest.checkoutTime} ✔</span>
                        </div>
                      ) : (
                        <div className="status-live-tag">
                          Still In-Hotel ❌
                        </div>
                      )}
                    </div>
                  </td>

                    <td data-label="Actions">
                      <div className="action-btns">
                        <button className="icon-btn view" onClick={() => navigate(`/view-document/${guest.id}`)}>
                          <FaFileAlt /> View Doc
                        </button>
                        <button className="icon-btn delete" onClick={() => handleDelete(guest.id)}>
                          <FaTrash /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasMore && (
              <div className="footer-action">
                <button className="load-more-btn" onClick={() => fetchGuests(true)} disabled={loading}>
                  {loading ? "..." : "Load More"} <FaChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        /* FORCED CENTERING CSS */
        .admin-page-wrapper {
          width: 100vw;
          min-height: 100vh;
          background: #f1f5f9;
          margin: 0;
          padding: 0;
          display: flex;
          justify-content: center; /* Centers horizontally */
          align-items: flex-start; /* Aligns to top */
          overflow-x: hidden;
        }

        .admin-page-container { 
          width: 100%;
          max-width: 1350px; /* Limits the table width on giant screens */
          padding: 30px 20px;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .content-layout { 
          width: 100%;
          margin: 0 auto;
        }

        .admin-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 30px; 
          flex-wrap: wrap; 
          gap: 20px;
          width: 100%;
        }
          /* Green Checkout Style */
.check-out-tag {
  margin-top: 5px;
}
.check-out-tag small {
  font-size: 10px;
  font-weight: 800;
  color: #94a3b8;
}
.check-out-tag span {
  color: #10b981; /* Success Green */
  font-weight: 700;
  font-size: 13px;
  display: block;
}

/* Red Still In-Hotel Style */
.status-live-tag {
  color: #ef4444; /* Danger Red */
  font-weight: 800;
  font-size: 11px;
  text-transform: uppercase;
  background: #fef2f2;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #fee2e2;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 5px;
}

        .header-left h1 { margin: 10px 0 0 0; font-size: 28px; color: #1e293b; font-weight: 800; }
        .back-nav { background: white; border: 1px solid #cbd5e1; padding: 10px 16px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 600; color: #64748b; transition: all 0.2s; }
        .back-nav:hover { background: #f8fafc; transform: translateX(-3px); }

        .search-wrapper { position: relative; flex: 1; max-width: 450px; min-width: 280px; }
        .s-icon { position: absolute; left: 15px; top: 15px; color: #94a3b8; }
        .search-wrapper input { width: 100%; padding: 14px 14px 14px 45px; border-radius: 14px; border: 1px solid #cbd5e1; outline: none; font-size: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }

        .table-card { background: white; border-radius: 20px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); width: 100%; overflow-x: auto; }
        .guest-table { width: 100%; border-collapse: collapse; min-width: 950px; }
        .guest-table th { background: #f8fafc; padding: 18px 20px; text-align: left; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #f1f5f9; }
        .guest-table td { padding: 20px; border-bottom: 1px solid #f1f5f9; font-size: 14px; vertical-align: top; }

        /* Content badges */
        .room-badge { background: #4f46e5; color: white; padding: 5px 12px; border-radius: 8px; font-weight: 800; font-size: 14px; }
        .names { font-weight: 700; color: #1e293b; display: flex; align-items: center; gap: 8px; font-size: 15px; }
        .status-live { color: #ef4444; font-weight: 800; font-size: 11px; background: #fef2f2; padding: 5px 10px; border-radius: 6px; border: 1px solid #fee2e2; }

        .action-btns { display: flex; flex-direction: column; gap: 8px; }
        .icon-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #e2e8f0; cursor: pointer; background: white; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; transition: all 0.2s; }
        .view:hover { background: #f5f3ff; color: #4f46e5; border-color: #4f46e5; }
        .delete:hover { background: #fef2f2; color: #ef4444; border-color: #ef4444; }

        /* MOBILE RESPONSIVE DESIGN */
        @media (max-width: 1024px) {
          .admin-page-container { padding: 15px; }
          .guest-table, .guest-table thead, .guest-table tbody, .guest-table th, .guest-table td, .guest-table tr { display: block; min-width: 0; }
          .guest-table thead { display: none; }
          .guest-table tr { margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 18px; padding: 15px; background: #fff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .guest-table td { display: flex; justify-content: space-between; align-items: center; text-align: right; padding: 12px 0; border-bottom: 1px dashed #f1f5f9; }
          .guest-table td:last-child { border-bottom: none; }
          .guest-table td::before { content: attr(data-label); font-weight: 800; color: #94a3b8; font-size: 11px; text-transform: uppercase; flex: 1; text-align: left; }
          
          .action-btns { flex-direction: row; width: 100%; gap: 10px; margin-top: 15px; }
          .icon-btn { flex: 1; justify-content: center; height: 48px; font-size: 14px; }
          .search-wrapper { min-width: 100%; order: 2; }
          .header-left { order: 1; width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default AllFormsPage;