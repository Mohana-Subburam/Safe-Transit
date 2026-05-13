import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { loginAPI } from "../api/authService";
import SafeTransitLogo from "../assets/images/SafeTransitLogo.png";
import loginScene from "../assets/images/Login_image.png";
import {
  AUTH,
  BRANDING,
  IMAGES,
  ROLE_OPTIONS,
  FIELDS,
  DIVIDER,
} from "../utils/Appconstants";
import "../assets/styles/auth.css";


const ROLE_ROUTES = {
  ADMINISTRATOR:      '/admin/dashboard',
  DISPATCHER:         '/dispatcher/dashboard',
  FLEET_MANAGER:      '/fleet/dashboard',
  DRIVER:             '/driver/dashboard',
  OPERATIONS_MANAGER: '/ops/dashboard',
  COMPLIANCE_OFFICER: '/compliance/dashboard',
  PASSENGER:          '/passenger/dashboard',
};

const InputField = ({ label, type, name, value, onChange }) => (
  <div className="auth-field">
    <label>{label}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="new-password" />
  </div>
);

const RoleDropdown = ({ selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref             = useRef(null);
  const selectedRole    = ROLE_OPTIONS.find(r => r.value === selected) || ROLE_OPTIONS[0];

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="role-dropdown">
      <label className="auth-role-label">{AUTH.SIGN_IN_AS}</label>
      <button type="button"
        className={`role-dropdown-trigger${open ? ' open' : ''}`}
        onClick={() => setOpen(o => !o)}>
        <div className="role-dropdown-selected">
          <span className="role-dropdown-icon">{selectedRole.emoji}</span>
          <div className="role-dropdown-info">
            <div className="role-dropdown-name">{selectedRole.label}</div>
            <div className="role-dropdown-desc">{selectedRole.desc}</div>
          </div>
        </div>
        <span className={`role-dropdown-arrow${open ? ' open' : ''}`}>▼</span>
      </button>
      {open && (
        <div className="role-dropdown-menu">
          {ROLE_OPTIONS.map(role => (
            <button key={role.value} type="button"
              className={`role-dropdown-item${selected === role.value ? ' selected' : ''}`}
              onClick={() => { onChange(role.value); setOpen(false); }}>
              <span className="role-dropdown-item-icon">{role.emoji}</span>
              <div className="role-dropdown-info">
                <div className="role-dropdown-item-name">{role.label}</div>
                <div className="role-dropdown-item-desc">{role.desc}</div>
              </div>
              {selected === role.value && <span className="role-dropdown-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function LoginPage() {
  const location  = useLocation();
  const { login } = useAuth();
  const redirectMsg = location.state?.message || '';

  const [form, setForm]                 = useState({ email: '', password: '' });
  const [showPass, setShowPass]         = useState(false);
  const [selectedRole, setSelectedRole] = useState(ROLE_OPTIONS[0].value);
  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.email.trim())    return AUTH.EMAIL_REQUIRED;
    if (!form.password.trim()) return AUTH.PASSWORD_REQUIRED;
    return null;
  };

  const handleSubmit = async () => {
    setError('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const data    = await loginAPI({ email: form.email.trim(), password: form.password });
      const payload = data?.data;
      if (!payload?.token) { setError(AUTH.LOGIN_FAILED); return; }
      login({ token: payload.token, role: payload.role, name: payload.name, email: payload.email, userId: payload.userId });
      window.location.href = ROLE_ROUTES[payload.role] || '/login';
    } catch (e) {
      setError(e.response?.data?.message || AUTH.INVALID_CREDENTIALS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* ── LEFT ── */}
      <div className="auth-left">
        <div className="auth-left-content">
          <img src={SafeTransitLogo} alt="SafeTransit" className="auth-logo-img" />

          <div className="auth-mid">
            <div className="auth-hero">
              <h2>{BRANDING.LOGIN_HEADLINE_1}<br /><span>{BRANDING.LOGIN_HEADLINE_2}</span></h2>
              <p>{BRANDING.LOGIN_DESC}</p>
            </div>

            {/* SVG scene image */}
            <div className="auth-scene-card">
              <img
                src={loginScene}
                alt="Night city transport scene with buses cars and trucks"
                className="auth-scene-img"
              />
              <div className="auth-scene-caption">
                <span className="auth-scene-caption-icon">🚌</span>
                <span className="auth-scene-caption-text">{IMAGES.LOGIN_CAPTION}</span>
                <span className="auth-scene-badge auth-scene-badge--teal">{IMAGES.LOGIN_BADGE}</span>
              </div>
            </div>
          </div>

          <div className="auth-stats">
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.LOGIN_STAT_1_NUM}</div>
              <div className="auth-stat-label">{BRANDING.LOGIN_STAT_1_LABEL}</div>
            </div>
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.LOGIN_STAT_2_NUM}</div>
              <div className="auth-stat-label">{BRANDING.LOGIN_STAT_2_LABEL}</div>
            </div>
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.LOGIN_STAT_3_NUM}</div>
              <div className="auth-stat-label">{BRANDING.LOGIN_STAT_3_LABEL}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT ── */}
      <div className="auth-right">
        <div className="auth-form-box">
          <div className="auth-tag">{AUTH.WELCOME_BACK}</div>
          <h1>{AUTH.SIGN_IN_TITLE}</h1>
          <p className="auth-sub">{AUTH.SIGN_IN_SUB}</p>

          {redirectMsg && <div className="auth-alert auth-alert--success">{redirectMsg}</div>}
          {error       && <div className="auth-alert auth-alert--error">{error}</div>}

          <RoleDropdown selected={selectedRole} onChange={setSelectedRole} />

          <InputField label={FIELDS.EMAIL_ADDRESS} type="email"
            name="email" value={form.email} onChange={handleChange} />

          <div className="auth-field">
            <label>{FIELDS.PASSWORD}</label>
            <div className="auth-pw-wrap">
              <input type={showPass ? 'text' : 'password'} name="password"
                value={form.password} onChange={handleChange}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                autoComplete="new-password" />
              <button type="button" className="auth-pw-toggle"
                onClick={() => setShowPass(p => !p)}>
                {showPass ? FIELDS.HIDE : FIELDS.SHOW}
              </button>
            </div>
          </div>

          <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? AUTH.SIGNING_IN : AUTH.SIGN_IN_BTN}
          </button>

          <div className="auth-divider"><hr /><span>{DIVIDER.NEW_TO_SAFETRANSIT}</span><hr /></div>
          <p className="auth-footer">
            {AUTH.NEW_PASSENGER}{' '}<Link to="/signup">{AUTH.CREATE_FREE_ACCOUNT}</Link>
          </p>
        </div>
      </div>

    </div>
  );
}