import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axiosConfig";
import SafeTransitLogo from "../assets/images/SafeTransitLogo.png";
import signupscene from "../assets/images/Signup_image.png";
import {
  AUTH,
  BRANDING,
  IMAGES,
  FIELDS,
  DIVIDER,
  SEX_OPTIONS,
} from "../utils/Appconstants";
import "../assets/styles/auth.css";


const InputField = ({ label, type, name, value, onChange }) => (
  <div className="auth-field">
    <label>{label}</label>
    <input type={type} name={name} value={value} onChange={onChange} autoComplete="off" />
  </div>
);

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm]         = useState({ name: '', email: '', password: '', phone: '', sex: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.name.trim())                               return AUTH.NAME_REQUIRED;
    if (form.name.trim().length < 2)                     return AUTH.NAME_MIN;
    if (!form.email.trim())                              return AUTH.EMAIL_REQUIRED;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return AUTH.EMAIL_INVALID;
    if (!form.password)                                  return AUTH.PASSWORD_REQUIRED;
    if (form.password.length < 6)                        return AUTH.PASSWORD_MIN;
    if (!form.phone.trim())                              return AUTH.PHONE_REQUIRED;
    if (!/^[6-9]\d{9}$/.test(form.phone))               return AUTH.PHONE_INVALID;
    return null;
  };

  const handleSubmit = async () => {
    setError(''); setSuccess('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const res = await axiosInstance.post("/passengers/passenger-create", {
        name: form.name.trim(), email: form.email.trim().toLowerCase(),
        password: form.password, phone: form.phone.trim(), sex: form.sex || null,
      });
      if (res.data?.status === 'SUCCESS' || res.data?.status === 'success') {
        setSuccess(AUTH.ACCOUNT_CREATED);
        setTimeout(() => navigate('/login', { state: { message: AUTH.ACCOUNT_CREATED_MSG } }), 2000);
      } else {
        setError(res.data?.message || AUTH.SIGNUP_FAILED);
      }
    } catch (e) {
      setError(e.response?.data?.message || AUTH.SIGNUP_FAILED);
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
              <h2>{BRANDING.SIGNUP_HEADLINE_1}<br /><span>{BRANDING.SIGNUP_HEADLINE_2}</span></h2>
              <p>{BRANDING.SIGNUP_DESC}</p>
            </div>

            {/* SVG scene image */}
            <div className="auth-scene-card">
              <img
                src={signupscene}
                alt="Daytime bus stop scene with passengers waiting"
                className="auth-scene-img"
              />
              <div className="auth-scene-caption">
                <span className="auth-scene-caption-icon">🧍</span>
                <span className="auth-scene-caption-text">{IMAGES.SIGNUP_CAPTION}</span>
                <span className="auth-scene-badge auth-scene-badge--gold">{IMAGES.SIGNUP_BADGE}</span>
              </div>
            </div>
          </div>

          <div className="auth-stats">
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.SIGNUP_STAT_1_NUM}</div>
              <div className="auth-stat-label">{BRANDING.SIGNUP_STAT_1_LABEL}</div>
            </div>
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.SIGNUP_STAT_2_NUM}</div>
              <div className="auth-stat-label">{BRANDING.SIGNUP_STAT_2_LABEL}</div>
            </div>
            <div className="auth-stat">
              <div className="auth-stat-num">{BRANDING.SIGNUP_STAT_3_NUM}</div>
              <div className="auth-stat-label">{BRANDING.SIGNUP_STAT_3_LABEL}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT ── */}
      <div className="auth-right">
        <div className="auth-form-box">
          <div className="auth-tag">{AUTH.JOIN_TAG}</div>
          <h1>{AUTH.CREATE_ACCOUNT_TITLE}</h1>
          <p className="auth-sub">{AUTH.CREATE_ACCOUNT_SUB}</p>

          {error   && <div className="auth-alert auth-alert--error">{error}</div>}
          {success && <div className="auth-alert auth-alert--success">{success}</div>}

          <InputField label={FIELDS.FULL_NAME} type="text" name="name" value={form.name} onChange={handleChange} />

          <div className="auth-row">
            <InputField label={FIELDS.EMAIL_ADDRESS} type="email" name="email" value={form.email} onChange={handleChange} />
            <InputField label={FIELDS.PHONE_NUMBER}  type="text"  name="phone" value={form.phone} onChange={handleChange} />
          </div>

          <div className="auth-row">
            <div className="auth-field">
              <label>{FIELDS.SEX}</label>
              <select name="sex" value={form.sex} onChange={handleChange}>
                <option value="">{FIELDS.SELECT}</option>
                {SEX_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="auth-field">
              <label>{FIELDS.PASSWORD}</label>
              <div className="auth-pw-wrap">
                <input type={showPass ? 'text' : 'password'} name="password"
                  value={form.password} onChange={handleChange} autoComplete="new-password" />
                <button type="button" className="auth-pw-toggle"
                  onClick={() => setShowPass(p => !p)}>
                  {showPass ? FIELDS.HIDE : FIELDS.SHOW}
                </button>
              </div>
            </div>
          </div>

          <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? AUTH.CREATING_ACCOUNT : AUTH.CREATE_ACCOUNT_BTN}
          </button>

          <div className="auth-divider"><hr /><span>{DIVIDER.ALREADY_REGISTERED}</span><hr /></div>
          <p className="auth-footer"><Link to="/login">{AUTH.SIGN_IN_LINK}</Link></p>
        </div>
      </div>

    </div>
  );
}