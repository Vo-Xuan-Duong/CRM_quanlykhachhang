import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { requestPasswordReset } from '../../api/user';
import "./ForgotPassword.css"
const ForgotPassword = () => {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) {
      alert('Vui lòng nhập Email hoặc Tên đăng nhập');
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordReset({ usernameOrEmail: v });
      alert(res?.message || 'Đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra email/SMS.');
      navigate('/login'); // sau khi gửi thành công quay lại login
    } catch (err) {
      const raw = err?.response?.data?.message || err?.message || 'Gửi yêu cầu thất bại';
      alert(raw);
      console.error('forgot-password error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="background-decoration">
        <div className="decoration-circle decoration-circle-1"></div>
        <div className="decoration-circle decoration-circle-2"></div>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <Mail className="logo-icon" />
          </div>
          <h1 className="auth-title">Quên mật khẩu</h1>
          <p className="auth-subtitle">
            Nhập Email hoặc Tên đăng nhập để nhận hướng dẫn đặt lại
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              placeholder="Email hoặc Tên đăng nhập"
              className="auth-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}
          </button>

          <div className="divider">
            <span className="divider-text">hoặc</span>
          </div>

          <div className="auth-switch">
            <p className="switch-text">
              Nhớ mật khẩu?
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="switch-btn"
              >
                Đăng nhập
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
