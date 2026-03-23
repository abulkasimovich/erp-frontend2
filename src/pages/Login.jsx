import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/services';
import styles from './Login.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError("Login va parolni kiriting"); return; }
    setLoading(true);
    try {
      const res = await authApi.loginAdmin({ login: email, password });
      const { accessToken, role } = res.data;
      login(accessToken, { email, role });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login yoki parol noto'g'ri");
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=80" alt="IT" className={styles.bgImage} />
        <div className={styles.leftOverlay} />
        <div className={styles.leftContent}>
          <div className={styles.brand}>
            <div className={styles.logoIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3L2 8L12 13L22 8L12 3Z" fill="white" opacity="0.9" />
                <path d="M2 16L12 21L22 16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
                <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className={styles.brandName}>CRM EDU</span>
          </div>
          <div className={styles.badge}>ZAMONAVIY<br />KASBLAR<br />MARKAZI</div>
        </div>
      </div>
      <div className={styles.right}>
        <div className={styles.card}>
          <h2 className={styles.title}>LOG IN</h2>
          <p className={styles.sub}>Please enter your credentials to access your account</p>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.group}>
              <label className={styles.label}>
                Login (Email) <span className={styles.required}>*</span>
              </label>
              <input
                className={styles.input}
                type="email"
                placeholder="example@gmail.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
              />
            </div>
            <div className={styles.group}>
              <label className={styles.label}>
                Parol <span className={styles.required}>*</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  className={styles.input}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Parol kiriting"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className={styles.eyeBtn}>
                  {showPass ? (
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <button type="submit" className={styles.btn} disabled={loading}>
              {loading && <span className={styles.spinner} />}
              {loading ? 'Enter...' : 'Enter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}