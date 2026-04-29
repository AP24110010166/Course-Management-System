import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaLock, FaBookOpen, FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';
import API from '../api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Authenticating...');
        try {
            const res = await API.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.user.role);
            localStorage.setItem('userId', res.data.user.id);
            localStorage.setItem('username', res.data.user.username);
            localStorage.setItem('email', res.data.user.email);
            localStorage.setItem('createdAt', res.data.user.createdAt);
            
            toast.success('Login successful!', { id: toastId });
            setTimeout(() => { window.location.href = '/'; }, 1000);
        } catch (error) { 
            toast.error(error.response?.data?.error || 'Login failed. Check credentials.', { id: toastId }); 
        }
    };

    return (
        <div className="auth-wrapper">
            <Toaster position="top-center" />
            <style>{`
                .auth-wrapper { display: flex; width: 100vw; min-height: 100vh; background: #ffffff; }
                .auth-gradient-panel { flex: 1.2; background: linear-gradient(135deg, #312e81 0%, #4f46e5 100%); color: white; display: flex; flex-direction: column; justify-content: center; padding: 60px; }
                .auth-gradient-panel h1 { font-size: 3rem; margin-bottom: 20px; font-weight: 800; line-height: 1.2; }
                .auth-gradient-panel p { font-size: 1.1rem; color: #e0e7ff; margin-bottom: 40px; line-height: 1.6; }
                .feature-list { list-style: none; padding: 0; }
                .feature-list li { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; font-size: 1.05rem; color: #e0e7ff; }
                .feature-icon { background: rgba(255, 255, 255, 0.2); padding: 10px; border-radius: 8px; display: flex; align-items: center; }
                .auth-form-container { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px; background: #ffffff; }
                .auth-box { width: 100%; max-width: 400px; }
                .auth-box h2 { font-size: 2rem; color: #312e81; margin-bottom: 10px; font-weight: 800;}
                .auth-box > p { color: #64748b; margin-bottom: 30px; }
                .input-group { margin-bottom: 20px; }
                .input-group label { display: block; font-size: 0.9rem; font-weight: 600; color: #334155; margin-bottom: 8px; }
                .input-wrapper { position: relative; display: flex; align-items: center; }
                .input-icon { position: absolute; left: 14px; color: #94a3b8; font-size: 1.1rem; }
                .input-wrapper input { width: 100%; padding: 14px 14px 14px 42px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 1rem; outline: none; background: #f8fafc; transition: 0.3s; }
                .input-wrapper input:focus { border-color: #4f46e5; background: #ffffff; box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1); }
                .btn-submit { width: 100%; padding: 14px; background: #4f46e5; color: white; font-size: 1rem; font-weight: 600; border: none; border-radius: 8px; cursor: pointer; transition: 0.3s; margin-top: 10px;}
                .btn-submit:hover { background: #4338ca; }
                .auth-footer { margin-top: 25px; text-align: center; color: #64748b; font-size: 0.95rem;}
                .auth-footer a { color: #4f46e5; text-decoration: none; font-weight: 600; }
                @media (max-width: 900px) { .auth-wrapper { flex-direction: column; } .auth-gradient-panel { padding: 40px 20px; text-align: center; } .feature-list { display: none; } }
            `}</style>
            
            <div className="auth-gradient-panel">
                <h1>EduManage Portal</h1>
                <p>Your complete online course management system. Learn, teach, and grow with our robust platform.</p>
                <ul className="feature-list">
                    <li><div className="feature-icon"><FaBookOpen /></div>Access Premium Courses</li>
                    <li><div className="feature-icon"><FaUserGraduate /></div>Track Your Enrollment Progress</li>
                    <li><div className="feature-icon"><FaChalkboardTeacher /></div>Expert Instructor Materials</li>
                </ul>
            </div>
            
            <div className="auth-form-container">
                <div className="auth-box">
                    <h2>Welcome Back</h2>
                    <p>Enter your details to sign in.</p>
                    
                    <form onSubmit={handleLogin}>
                        <div className="input-group">
                            <label>Email Address</label>
                            <div className="input-wrapper">
                                <FaEnvelope className="input-icon" />
                                <input type="email" placeholder="student@example.com" onChange={e => setEmail(e.target.value)} required />
                            </div>
                        </div>
                        <div className="input-group">
                            <label>Password</label>
                            <div className="input-wrapper">
                                <FaLock className="input-icon" />
                                <input type="password" placeholder="••••••••" onChange={e => setPassword(e.target.value)} required />
                            </div>
                        </div>
                        <button type="submit" className="btn-submit">Sign In</button>
                    </form>
                    <div className="auth-footer">New to EduManage? <Link to="/signup">Register here</Link></div>
                </div>
            </div>
        </div>
    );
};
export default Login;