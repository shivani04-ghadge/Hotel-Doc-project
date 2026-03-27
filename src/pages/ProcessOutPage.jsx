import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { FaArrowLeft, FaDoorOpen, FaClock, FaCheckCircle, FaEdit } from "react-icons/fa";

const ProcessOutPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [guestData, setGuestData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutTime, setCheckoutTime] = useState("");

  useEffect(() => {
    // Correct way to get local ISO string for datetime-local input
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now - offset).toISOString().slice(0, 16);
    setCheckoutTime(localISOTime);

    const getData = async () => {
      try {
        const docRef = doc(db, "guestForms", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setGuestData(docSnap.data());
        } else {
          alert("Guest record not found!");
          navigate("/verify");
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, [id, navigate]);

  const handleConfirmCheckout = async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      const guestRef = doc(db, "guestForms", id);
      
      // Formatting for the human-readable database entry
      const formattedTime = new Date(checkoutTime).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      await updateDoc(guestRef, {
        isVerified: true,
        status: "Checked Out",
        checkoutTime: formattedTime,
        checkoutTimestamp: new Date(checkoutTime), // Store as actual date for filtering
        processedBy: auth.currentUser?.email || "Unknown Employee",
        updatedAt: new Date(),
      });

      alert("Checkout Successful!");
      navigate("/verify"); 
    } catch (err) {
      alert("Error processing checkout: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Syncing Guest Details...</p>
      </div>
    );

  return (
    <div className="page-container">
      <style>{`
        .page-container {
          min-height: 100vh; width: 100vw; display: flex;
          justify-content: center; align-items: flex-start;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          padding: 20px 15px; box-sizing: border-box; font-family: 'Inter', sans-serif;
        }

        .checkout-card {
          width: 100%; max-width: 480px; background: #ffffff;
          padding: 35px 25px; border-radius: 28px; color: #1e293b;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
        }

        .header-row { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; }
        .back-btn { 
          background: #f1f5f9; border: none; color: #64748b; 
          width: 42px; height: 42px; border-radius: 12px; 
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        
        .checkout-title { margin: 0; font-size: 22px; font-weight: 800; color: #1e293b; }

        .notice-box { 
          background: #fffbeb; border: 1px solid #fde68a; 
          padding: 15px; border-radius: 16px; margin-bottom: 25px; 
        }
        .notice-title { display: flex; align-items: center; gap: 8px; color: #b45309; font-weight: 700; font-size: 13px; margin-bottom: 4px; }
        .notice-text { font-size: 12px; color: #d97706; margin: 0; line-height: 1.4; }
        
        .info-list { display: flex; flex-direction: column; gap: 15px; margin-bottom: 30px; }
        .info-item { display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; }
        .info-label { color: #94a3b8; font-size: 10px; text-transform: uppercase; font-weight: 800; letter-spacing: 0.5px; }
        .info-value { font-weight: 700; font-size: 15px; color: #1e293b; }

        .time-edit-section {
          background: #f8fafc; padding: 20px; border-radius: 20px; 
          margin-bottom: 30px; border: 1px solid #e2e8f0;
        }

        .time-input-wrapper input {
          width: 100%; background: #ffffff; border: 1px solid #cbd5e1;
          padding: 12px; border-radius: 10px; font-family: inherit;
          font-size: 16px; font-weight: 600; margin-top: 10px; outline: none;
        }

        .checkout-btn {
          width: 100%; padding: 16px; background: #10b981;
          border: none; border-radius: 14px; color: white;
          font-weight: 800; font-size: 16px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
        }
        .checkout-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .footer-log { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 20px; }
        .footer-log span { color: #4f46e5; font-weight: 700; }

        .loader-container { height: 100vh; background: #f1f5f9; display: flex; flex-direction: column; justify-content: center; align-items: center; }
        .spinner { border: 4px solid #e2e8f0; border-left-color: #4f46e5; border-radius: 50%; width: 30px; height: 30px; animation: spin 1s linear infinite; margin-bottom: 10px; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="checkout-card">
        <div className="header-row">
          <button onClick={() => navigate("/verify")} className="back-btn">
            <FaArrowLeft />
          </button>
          <h2 className="checkout-title">Guest Checkout</h2>
        </div>

        <div className="notice-box">
          <div className="notice-title"><FaDoorOpen /> Front Desk Action</div>
          <p className="notice-text">Ensure keys are returned and all room services are settled.</p>
        </div>

        <div className="info-list">
          <div className="info-item">
            <span className="info-label">Guest Name</span>
            <span className="info-value">{guestData.names?.[0] || "Unnamed Guest"}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Allocated Room</span>
            <span className="info-value" style={{color: '#4f46e5'}}>{guestData.room_no || "N/A"}</span>
          </div>
        </div>

        <div className="time-edit-section">
          <span className="info-label"><FaClock style={{marginRight: '6px'}}/> Confirm Checkout Time</span>
          <div className="time-input-wrapper">
            <input 
              type="datetime-local" 
              value={checkoutTime} 
              onChange={(e) => setCheckoutTime(e.target.value)}
            />
          </div>
          <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FaEdit /> Manually adjust if processing late.
          </p>
        </div>

        <button 
          onClick={handleConfirmCheckout} 
          className="checkout-btn"
          disabled={submitting}
        >
          {submitting ? "Processing..." : "Complete Checkout"} <FaCheckCircle />
        </button>

        <p className="footer-log">
          Logged in as: <span>{auth.currentUser?.email?.split('@')[0]}</span>
        </p>
      </div>
    </div>
  );
};

export default ProcessOutPage;