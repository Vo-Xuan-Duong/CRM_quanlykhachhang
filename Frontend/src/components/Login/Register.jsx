import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, Phone } from 'lucide-react';
import styles from './Register.module.css';
import { registerUser } from '../../api/user';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((s) => ({ ...s, [name]: type === 'checkbox' ? checked : value }));
  };

  // Auto đề xuất username từ email nếu để trống
  const fallbackUsername = useMemo(() => {
    const prefix = (formData.email || '').split('@')[0] || '';
    return prefix.trim();
  }, [formData.email]);

  const validate = () => {
    if (!formData.fullName.trim()) return 'Vui lòng nhập họ và tên.';
    if (!formData.email.trim()) return 'Vui lòng nhập email.';
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) return 'Email không hợp lệ.';
    if (!formData.phone.trim()) return 'Vui lòng nhập số điện thoại.';
    if (!/^\d{9,12}$/.test(formData.phone.trim())) return 'Số điện thoại không hợp lệ.';
    if (!formData.password) return 'Vui lòng nhập mật khẩu.';
    if (formData.password.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
    if (formData.password !== formData.confirmPassword) return 'Mật khẩu xác nhận không khớp!';
    return '';
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    const err = validate();
    if (err) {
      alert(err);
      return;
    }

    const username = (formData.username?.trim() || fallbackUsername || '').trim();

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      username,
      password: formData.password,
    };

    setLoading(true);
    try {
      const res = await registerUser(payload);
      console.log('Registration response:', res);
      alert('Đăng ký thành công!');
      navigate('/login');
    } catch (err) {
      const rawMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Đăng ký thất bại';

      let uiMsg = rawMsg;
      if (/Key \(email\).+already exists/i.test(rawMsg)) {
        uiMsg = 'Email đã tồn tại. Vui lòng dùng email khác.';
      } else if (/Key \(username\).+already exists/i.test(rawMsg)) {
        uiMsg = 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.';
      }
      alert(uiMsg);

      if (/email.+already exists/i.test(rawMsg)) {
        const emailInput = document.querySelector('input[name="email"]');
        emailInput?.focus();
      }
      console.error('Register error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.backgroundDecoration}>
        <div className={styles.decorationCircle1}></div>
        <div className={styles.decorationCircle2}></div>
        <div className={styles.decorationCircle3}></div>
      </div>

      <div className={styles.registerCard}>
        <div className={styles.registerHeader}>
          <div className={styles.registerLogo}>
            <User className="logo-icon" />
          </div>
          <h1 className={styles.registerTitle}>Đăng Ký</h1>
         
        </div>

        {/* Dùng form đúng chuẩn, không lồng register-form lần 2 */}
        <form className={styles.registerForm} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <User className={styles.icon} />
            </div>
            <input
              type="text"
              name="fullName"
              placeholder="Họ và tên"
              value={formData.fullName}
              onChange={handleInputChange}
              className={styles.registerInput}
              required
              autoComplete="name"
            />
          </div>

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
              className={styles.registerInput}
              autoComplete="username"
            />
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <Mail className={styles.icon} />
            </div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleInputChange}
              className={styles.registerInput}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <Phone className={styles.icon} />
            </div>
            <input
              type="tel"
              name="phone"
              placeholder="Số điện thoại"
              value={formData.phone}
              onChange={handleInputChange}
              className={styles.registerInput}
              required
              inputMode="numeric"
              autoComplete="tel"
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
              className={styles.registerInput}
              required
              autoComplete="new-password"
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

          <div className={styles.inputGroup}>
            <div className={styles.inputIcon}>
              <Lock className={styles.icon} />
            </div>
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Xác nhận mật khẩu"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className={styles.registerInput}
              required
              autoComplete="new-password"
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              className={styles.passwordToggle}
              aria-label={showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
            >
              {showConfirmPassword ? <EyeOff className={styles.icon} /> : <Eye className={styles.icon} />}
            </button>
          </div>

          <button
            type="submit"
            className={styles.registerSubmitBtn}
            disabled={loading}
          >
            {loading ? 'Đang đăng ký...' : 'Đăng Ký'}
          </button>
        </form>

        <div className={styles.registerSwitch}>
          <p className={styles.switchText}>
            Đã có tài khoản?
            <button
              type="button"
              onClick={() => navigate('/login')}
              className={styles.switchBtn}
            >
              Đăng nhập
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
