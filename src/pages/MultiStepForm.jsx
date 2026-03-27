import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase"; 
import { FaUserPlus, FaBed, FaCheckDouble, FaTrash, FaPlus, FaArrowLeft, FaArrowRight } from "react-icons/fa";

const MultiStepForm = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const user = auth.currentUser; 

  const [form, setForm] = useState({
    names: [""],
    ages: [""],
    phoneNumbers: [""],
    address: "",
    nationality: "",
    arrivalDateTime: "", 
    room_no: "",
    purpose_of_visit: "",
    register_no: "",
    email: "",
  });

  const updateField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateArrayField = (key, index, value) => {
    const updated = [...form[key]];
    updated[index] = value;
    updateField(key, updated);
  };

  // Improved: Handles adding to multiple arrays simultaneously (for names and ages)
  const addMember = () => {
    setForm(prev => ({
      ...prev,
      names: [...prev.names, ""],
      ages: [...prev.ages, ""]
    }));
  };

  // Improved: Handles removing from multiple arrays simultaneously
  const removeMember = (index) => {
    setForm(prev => ({
      ...prev,
      names: prev.names.filter((_, i) => i !== index),
      ages: prev.ages.filter((_, i) => i !== index)
    }));
  };

  const addToArrayField = (key) =>
    updateField(key, [...form[key], ""]);

  const removeFromArrayField = (key, index) => {
    const updated = form[key].filter((_, i) => i !== index);
    updateField(key, updated.length ? updated : [""]);
  };

  const submit = async () => {
    if (!user) {
      alert("Error: You must be logged in to register a guest.");
      return;
    }

    try {
      const now = new Date();
      const docRef = await addDoc(collection(db, "guestForms"), {
        ...form,
        employeeId: user.uid,        
        employeeEmail: user.email,   
        checkInDate: now.toLocaleDateString(), 
        checkInTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "Pending",
        isVerified: false, 
        createdAt: serverTimestamp(), 
      });

      alert("Guest Registered Successfully!");
      navigate(`/upload/${docRef.id}`); 
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const progressWidth = ((step - 1) / 2) * 100 + "%";

  return (
    <div className="page-container">
      <div className="form-card">
        <header className="form-header">
            <h2 className="title">Guest Registration</h2>
            <div className="progress-container">
                <div className="progress-bar" style={{ width: progressWidth }}></div>
            </div>
            <div className="step-labels">
                <span className={step >= 1 ? "active" : ""}>Identity</span>
                <span className={step >= 2 ? "active" : ""}>Stay</span>
                <span className={step >= 3 ? "active" : ""}>Finalize</span>
            </div>
        </header>

        {/* STEP 1: GUEST IDENTITY */}
        {step === 1 && (
          <div className="fade-in">
            <div className="section-header">
              <label><FaUserPlus /> Guests & Ages</label>
              <button type="button" className="mini-add-btn" onClick={addMember}>
                <FaPlus /> Add Member
              </button>
            </div>

            {form.names.map((_, i) => (
              <div key={i} className="guest-row">
                <input
                  placeholder="Full Name"
                  value={form.names[i]}
                  onChange={(e) => updateArrayField("names", i, e.target.value)}
                  required
                />
                <div className="row-actions">
                    <input
                      type="number"
                      placeholder="Age"
                      className="small-input"
                      value={form.ages[i]}
                      onChange={(e) => updateArrayField("ages", i, e.target.value)}
                      required
                    />
                    {form.names.length > 1 && (
                      <button type="button" className="delete-btn" onClick={() => removeMember(i)}>
                        <FaTrash />
                      </button>
                    )}
                </div>
              </div>
            ))}

            <div className="section-header">
              <label>Contact Numbers</label>
              <button type="button" className="mini-add-btn" onClick={() => addToArrayField("phoneNumbers")}>
                <FaPlus /> Phone
              </button>
            </div>

            {form.phoneNumbers.map((phone, i) => (
              <div key={i} className="row">
                <input
                  placeholder={`Phone #${i + 1}`}
                  value={phone}
                  onChange={(e) => updateArrayField("phoneNumbers", i, e.target.value)}
                  required
                />
                {form.phoneNumbers.length > 1 && (
                  <button type="button" className="delete-btn-solo" onClick={() => removeFromArrayField("phoneNumbers", i)}>
                    <FaTrash />
                  </button>
                )}
              </div>
            ))}

            <div className="button-group">
              <button type="button" className="secondary" onClick={() => navigate("/user-dashboard")}>
                Cancel
              </button>
              <button type="button" onClick={() => setStep(2)}>
                Next <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: STAY DETAILS */}
        {step === 2 && (
          <div className="fade-in">
            <h3 className="section-title"><FaBed /> Stay Information</h3>
            <label className="input-label">Residential Address</label>
            <textarea
              placeholder="Permanent address of the primary guest"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              rows="3"
            />
            
            <div className="grid-2">
                <div>
                    <label className="input-label">Nationality</label>
                    <input
                    placeholder="e.g. Indian"
                    value={form.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    />
                </div>
                <div>
                    <label className="input-label">Room No.</label>
                    <input
                    placeholder="Room"
                    value={form.room_no}
                    onChange={(e) => updateField("room_no", e.target.value)}
                    />
                </div>
            </div>

            <div className="button-group">
              <button className="secondary" onClick={() => setStep(1)}><FaArrowLeft /> Back</button>
              <button onClick={() => setStep(3)}>Next <FaArrowRight /></button>
            </div>
          </div>
        )}

        {/* STEP 3: FINAL DETAILS */}
        {step === 3 && (
          <div className="fade-in">
            <h3 className="section-title"><FaCheckDouble /> Final Submission</h3>
            <label className="input-label">Visit Purpose</label>
            <input
              placeholder="e.g. Business, Tourism"
              value={form.purpose_of_visit}
              onChange={(e) => updateField("purpose_of_visit", e.target.value)}
            />
            <label className="input-label">Register Serial No.</label>
            <input
              placeholder="Entry Serial Number"
              value={form.register_no}
              onChange={(e) => updateField("register_no", e.target.value)}
            />
            <label className="input-label">Contact Email</label>
            <input
              type="email"
              placeholder="guest@example.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />

            <div className="button-group">
              <button className="secondary" onClick={() => setStep(2)}><FaArrowLeft /> Back</button>
              <button onClick={submit} className="finish-btn">Complete Registration</button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .page-container {
          min-height: 100vh; width: 100vw; display: flex;
          justify-content: center; align-items: flex-start;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          padding: 30px 15px; box-sizing: border-box; font-family: 'Inter', sans-serif;
        }

        .form-card {
          width: 100%; max-width: 550px; padding: 40px 30px;
          background: #ffffff; border-radius: 28px; color: #1e293b;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
        }

        .form-header { margin-bottom: 30px; }
        .title { margin: 0 0 20px; font-size: 24px; text-align: center; font-weight: 800; color: #1e293b; }
        
        .progress-container { width: 100%; height: 6px; background: #f1f5f9; border-radius: 10px; margin-bottom: 10px; overflow: hidden; }
        .progress-bar { height: 100%; background: #4f46e5; transition: width 0.4s ease; }
        .step-labels { display: flex; justify-content: space-between; }
        .step-labels span { font-size: 9px; color: #94a3b8; font-weight: 800; text-transform: uppercase; }
        .step-labels span.active { color: #4f46e5; }

        .guest-row { margin-bottom: 15px; border-bottom: 1px dashed #e2e8f0; padding-bottom: 15px; }
        .row-actions { display: flex; gap: 10px; margin-top: 10px; }
        .row { display: flex; gap: 10px; margin-bottom: 10px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        
        .input-label { display: block; margin: 15px 0 6px; color: #64748b; font-size: 11px; text-transform: uppercase; font-weight: 700; }
        
        input, textarea { 
          width: 100%; padding: 14px; border-radius: 12px; 
          background: #f8fafc; border: 1px solid #e2e8f0; 
          font-size: 16px; box-sizing: border-box; outline: none; transition: 0.2s;
        }
        input:focus { border-color: #4f46e5; background: #fff; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1); }
        .small-input { width: 80px; flex-shrink: 0; }

        button { 
          padding: 14px 20px; border-radius: 12px; border: none; 
          background: #4f46e5; color: white; cursor: pointer; 
          font-weight: 700; display: flex; align-items: center; 
          justify-content: center; gap: 8px; font-size: 15px;
        }
        
        .secondary { background: #f1f5f9; color: #64748b; }
        .delete-btn { background: #fff1f2; color: #e11d48; flex: 1; }
        .delete-btn-solo { background: #fff1f2; color: #e11d48; width: 48px; height: 48px; flex-shrink: 0; padding: 0; }
        
        .mini-add-btn { padding: 6px 12px; font-size: 11px; background: #f0fdf4; color: #16a34a; }
        .finish-btn { background: #10b981; }

        .button-group { display: flex; gap: 12px; margin-top: 30px; }
        .button-group button { flex: 1; }
        
        .section-header { 
          display: flex; justify-content: space-between; 
          align-items: center; margin: 25px 0 10px; 
          border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; 
        }
        .section-header label { color: #1e293b; font-weight: 800; font-size: 13px; display: flex; align-items: center; gap: 8px; }

        @media (max-width: 480px) {
            .grid-2 { grid-template-columns: 1fr; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default MultiStepForm;