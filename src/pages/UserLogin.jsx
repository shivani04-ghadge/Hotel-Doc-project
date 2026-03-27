import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const UserLogin = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      
      const user = userCredential.user;
      const now = new Date();

      // Create Session Record for Shift Tracking
      // Using serverTimestamp() for better accuracy across timezones
      await addDoc(collection(db, "employeeSessions"), {
        uid: user.uid,
        email: user.email,
        loginTime: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        loginDate: now.toLocaleDateString('en-CA'), // YYYY-MM-DD format
        createdAt: serverTimestamp() 
      });

      navigate("/user-dashboard");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <style>{`
        .login-page-wrapper {
          margin: 0; padding: 0; font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          display: flex; justify-content: center; align-items: center;
          min-height: 100vh; width: 100vw;
        }

        .container {
          background: #ffffff; padding: 45px 40px; border-radius: 28px;
          width: 100%; max-width: 400px; color: #1e293b;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
          border: 1px solid #ffffff; display: flex;
          flex-direction: column; gap: 25px;
          animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        h2 { text-align: center; margin: 0; font-weight: 800; font-size: 30px; letter-spacing: -1px; }

        .welcome-text { text-align: center; color: #64748b; font-size: 14px; margin-top: -15px; font-weight: 500; }

        form { display: flex; flex-direction: column; gap: 18px; }

        .input-group { position: relative; width: 100%; }

        label {
          display: block; font-weight: 700; font-size: 11px; color: #64748b;
          text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; margin-left: 4px;
        }

        input {
          width: 100%; padding: 14px 45px 14px 16px; border-radius: 12px;
          border: 1px solid #e2e8f0; background: #f8fafc; color: #1e293b;
          outline: none; font-size: 15px; box-sizing: border-box; transition: 0.2s ease;
        }

        input:focus { border-color: #4f46e5; background: #fff; box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1); }

        .toggle-btn {
          position: absolute; bottom: 12px; right: 15px;
          background: transparent; border: none; cursor: pointer;
          color: #94a3b8; display: flex; align-items: center;
        }

        .toggle-btn:hover { color: #4f46e5; }
        .toggle-btn svg { width: 20px; height: 20px; }

        .submit-btn {
          width: 100%; padding: 15px; border: none; border-radius: 12px;
          background: #4f46e5; color: white; font-weight: 700; font-size: 16px;
          cursor: pointer; transition: all 0.3s ease; display: flex;
          justify-content: center; align-items: center; margin-top: 10px;
          box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.2);
        }

        .submit-btn:hover:not(:disabled) { background: #4338ca; transform: translateY(-2px); }
        .submit-btn:disabled { background: #94a3b8; cursor: not-allowed; }

        .spinner {
          border: 2px solid rgba(255,255,255,0.3); border-top: 2px solid white;
          border-radius: 50%; width: 18px; height: 18px; animation: spin 0.8s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="container">
        <header style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h2>User Login</h2>
          <p className="welcome-text">Employee shift tracking portal</p>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              onChange={handleChange}
              required
            />

            <button
              type="button"
              className="toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <div className="spinner"></div> : "Login to Portal"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserLogin;