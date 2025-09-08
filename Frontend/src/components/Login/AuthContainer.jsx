import React from 'react';
import { useLocation } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import styles from  './AuthContainer.module.css';

const AuthContainer = () => {
  const location = useLocation();
  const isLogin = location.pathname === '/login';

  return (
    <div className={styles.authWrapper}>
      {isLogin ? <Login /> : <Register />}
    </div>
  );
};

export default AuthContainer;
