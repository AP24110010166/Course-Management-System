import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaUserShield, FaKey, FaBookOpen, FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';
import API from '../api';

const Signup = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [adminCode, setAdminCode] = useState('');
    const [instructorCode, setInstructorCode] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Creating your account...');
        try {
            await API.post('/auth/signup', { username, email, password, role, adminCode, instructorCode });
            toast.success('Registration successful! Redirecting...', { id: toastId });
            setTimeout(() => { navigate('/login'); }, 1500);
        } catch (error) { 
            toast.error(error.response?.data?.error || 'Registration failed.', { id: toastId }); 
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
                .auth-form-container { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 40px; background: #ffffff; overflow-y: auto; }
                .auth-box { width: 100%; max-width: 400px; }
                .auth-box h2 { font-size: 2rem; color: #312e81; margin-bottom: 10px; font-weight: 800;}
                .auth-box > p { color: #64748b; margin-bottom: 30px; }
                .input-group { margin-bottom: 15px; }
                .input-group label { display: block; font-size: 0.9rem; font-weight: 600; color: #334155; margin-bottom: 8px; }
                .input-wrapper { position: relative; display: flex; align-items: center; }
                .input-icon { position: absolute; left: 14px; color: #94a3b8; font-size: 1.1rem; }
                .input-wrapper input, .input-wrapper select { width: 100%; padding: 12px 14px 12px 42px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 1rem; outline: none; background: #f8fafc; transition: 0.3s; appearance: none;}
                .input-wrapper input:focus, .input-wrapper select:focus { border-color: #4f46e5; background: #ffffff; box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1); }
                .btn-submit { width: 100%; padding: 14px; background: #4f46e5; color: white; font-size: 1rem; font-weight: 600; border: none; border-radius: 8px; cursor: pointer; transition: 0.3s; margin-top: 10px;}
                .btn-submit:hover { background: #4338ca; }
                .auth-footer { margin-top: 25px; text-align: center; color: #64748b; font-size: 0.95rem;}
                .auth-footer a { color: #4f46e5; text-decoration: none; font-weight: 600; }
                @media (max-width: 900px) { .auth-wrapper { flex-direction: column; } .auth-gradient-panel { padding: 40px 20px; text-align: center; } .feature-list { display: none; } }
            `}</style>
            
            <div className="auth-gradient-panel">
                <h1>Join EduManage</h1>
                <p>Start your learning journey today. Explore top-tier courses and track your progress seamlessly.</p>
                <ul className="feature-list">
                    <li><div className="feature-icon"><FaBookOpen /></div>Access Premium Courses</li>
                    <li><div className="feature-icon"><FaUserGraduate /></div>Track Your Enrollment Progress</li>
                    <li><div className="feature-icon"><FaChalkboardTeacher /></div>Expert Instructor Materials</li>
                </ul>
            </div>
            
            <div className="auth-form-container">
                <div className="auth-box">
                    <h2>Register</h2>
                    <p>Create your account to get started.</p>
                    
                    <form onSubmit={handleSignup}>
                        <div className="input-group">
                            <label>Username</label>
                            <div className="input-wrapper"><FaUser className="input-icon" /><input type="text" placeholder="johndoe" onChange={e => setUsername(e.target.value)} required /></div>
                        </div>
                        <div className="input-group">
                            <label>Email Address</label>
                            <div className="input-wrapper"><FaEnvelope className="input-icon" /><input type="email" placeholder="student@example.com" onChange={e => setEmail(e.target.value)} required /></div>
                        </div>
                        <div className="input-group">
                            <label>Password</label>
                            <div className="input-wrapper"><FaLock className="input-icon" /><input type="password" placeholder="••••••••" onChange={e => setPassword(e.target.value)} required /></div>
                        </div>
                        <div className="input-group">
                            <label>Account Role</label>
                            <div className="input-wrapper">
                                <FaUserShield className="input-icon" />
                                <select value={role} onChange={e => setRole(e.target.value)}>
                                    <option value="student">Student</option>
                                    <option value="instructor">Instructor</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>
                        </div>
                        
                        {role === 'admin' && (
                            <div className="input-group">
                                <label>Admin Secret Code</label>
                                <div className="input-wrapper"><FaKey className="input-icon" /><input type="password" placeholder="Enter 'admin@123'" onChange={e => setAdminCode(e.target.value)} required /></div>
                            </div>
                        )}
                        {role === 'instructor' && (
                            <div className="input-group">
                                <label>Instructor Secret Code</label>
                                <div className="input-wrapper"><FaKey className="input-icon" /><input type="password" placeholder="Enter 'instructor@123'" onChange={e => setInstructorCode(e.target.value)} required /></div>
                            </div>
                        )}
                        <button type="submit" className="btn-submit">Create Account</button>
                    </form>
                    <div className="auth-footer">Already have an account? <Link to="/login">Sign in here</Link></div>
                </div>
            </div>
        </div>
    );
};
export default Signup;