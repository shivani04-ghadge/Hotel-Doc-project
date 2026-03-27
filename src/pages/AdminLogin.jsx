import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

const AdminLogin = () => {
  const [data, setData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setData({ ...data, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      navigate("/admin-dashboard");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="login-wrapper">
      <style>{`
        .login-wrapper {
          margin: 0;
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .login-container {
          background: #ffffff;
          padding: 50px 40px;
          border-radius: 28px;
          width: 100%;
          max-width: 420px; /* Fluid width up to 420px */
          color: #1e293b;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
          border: 1px solid #ffffff;
          display: flex;
          flex-direction: column;
          gap: 30px;
          box-sizing: border-box;
        }

        .login-header {
          text-align: center;
        }

        .login-header h2 {
          margin: 0;
          font-size: 32px;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: -1px;
        }

        .login-header p {
          color: #64748b;
          font-size: 15px;
          margin-top: 10px;
          font-weight: 500;
          line-height: 1.4;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .input-group {
          position: relative;
          width: 100%;
        }

        input {
          width: 100%;
          padding: 16px 45px 16px 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          outline: none;
          font-size: 16px; /* 16px prevents iOS zoom on focus */
          color: #1e293b;
          box-sizing: border-box;
          transition: all 0.2s ease;
        }

        input:focus {
          background: #ffffff;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        .toggle-btn {
          position: absolute;
          top: 50%;
          right: 18px;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          padding: 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          color: #94a3b8;
          transition: color 0.2s;
        }

        .toggle-btn:hover {
          color: #4f46e5;
        }

        .toggle-btn svg {
          width: 22px;
          height: 22px;
          stroke: currentColor;
        }

        .submit-btn {
          width: 100%;
          padding: 16px;
          border: none;
          border-radius: 14px;
          background: #4f46e5;
          color: white;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 10px;
          box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);
        }

        .submit-btn:hover {
          background: #4338ca;
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3);
        }

        .submit-btn:active {
          transform: translateY(0);
        }

        /* --- Mobile Responsiveness --- */
        @media (max-width: 480px) {
          .login-container {
            padding: 35px 25px;
            gap: 25px;
            border-radius: 24px;
          }

          .login-header h2 {
            font-size: 26px;
          }

          .login-header p {
            font-size: 14px;
          }

          input {
            padding: 14px 45px 14px 14px;
            font-size: 16px;
          }

          .submit-btn {
            padding: 14px;
          }
        }
      `}</style>

      <div className="login-container">
        <div className="login-header">
          <h2>Admin Access</h2>
          <p>Please enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="Admin Email"
              autoComplete="email"
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              autoComplete="current-password"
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
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M1 1l22 22" strokeWidth="2" strokeLinecap="round" />
                  <path d="M17.94 17.94A10.94 10.94 0 0112 20c-5.25 0-9.71-3.22-11-8 1.2-3.78 5.75-8 11-8 2.37 0 4.6.78 6.39 2.07" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M9.88 9.88a3 3 0 104.24 4.24" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 5c-5.25 0-9.71 3.22-11 8 1.2 3.78 5.75 8 11 8 5.25 0 9.71-3.22 11-8-1.2-3.78-5.75-8-11-8z" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="12" cy="12" r="3" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              )}
            </button>
          </div>

          <button type="submit" className="submit-btn">
            Login to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;