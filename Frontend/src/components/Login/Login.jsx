import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import styles from'./Login.module.css';
import { loginUser } from '../../api/user';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const username = formData.username.trim();
    const password = formData.password;
    if (!username || !password) {
      alert('Vui lòng nhập đủ Tên đăng nhập và Mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const res = await loginUser({ username, password });
      console.log('Login response:', res);
  if (res?.data?.accessToken) localStorage.setItem('access_token', res.data.accessToken);
  if (res?.data?.refreshToken) localStorage.setItem('refresh_token', res.data.refreshToken);

  navigate('/reports');
    } catch (err) {
      const status = err?.response?.status;
      const raw = err?.response?.data?.message || err?.message || 'Đăng nhập thất bại!';
      alert(status === 401 ? 'Sai tên đăng nhập hoặc mật khẩu.' : raw);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.backgroundDecoration}>
        <div className={styles.decorationCircle1}></div>
        <div className={styles.decorationCircle2}></div>
      </div>

      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <div className={styles.authLogo}>
            <Lock className={styles.logoIcon} />
          </div>
          <h1 className={styles.authTitle}>Đăng Nhập</h1>
        </div>

        {/* form để Enter = submit */}
        <form className={styles.authForm} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <User className={styles.icon} />
            </div>
            <input
              type="text"
              name="username"
              placeholder="Tên đăng nhập"
              value={formData.username}
              onChange={handleInputChange}
              className={styles.authInput}
              required
              autoComplete="username"
            />
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <Lock className={styles.icon} />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Mật khẩu"
              value={formData.password}
              onChange={handleInputChange}
              className={styles.authInput}
              required
              autoComplete="current-password"
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className={styles.passwordToggle}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOff className={styles.icon} /> : <Eye className={styles.icon} />}
            </button>
          </div>

          <div className={styles.resetPasswordContainer}>
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className={styles.resetPasswordBtn}
            >
              Quên mật khẩu?
            </button>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
          </button>

          <div className={styles.divider}>
            <span className={styles.dividerText}>hoặc</span>
          </div>
        </form>

        <div className={styles.authSwitch}>
          <p className={styles.switchText}>
            Chưa có tài khoản?
            <button
              type="button"
              onClick={() => navigate('/register')}
              className={styles.switchBtn}
            >
              Đăng ký ngay
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
