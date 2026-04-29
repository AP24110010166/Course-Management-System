import React, { useEffect, useState } from 'react';
import { FaHome, FaBook, FaUserAlt, FaPlus, FaSignOutAlt, FaChartBar, FaUsers, FaClipboardList, FaGraduationCap, FaTrash, FaCheckCircle, FaTimes, FaEye } from 'react-icons/fa';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import API from '../api';

const Dashboard = () => {
    // Data States
    const [courses, setCourses] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [usersList, setUsersList] = useState([]);
    const [stats, setStats] = useState({ totalStudents: 0, totalCourses: 0, totalEnrollments: 0 });
    
    // Form States (Courses)
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [instructor, setInstructor] = useState('');
    const [price, setPrice] = useState('');
    const [duration, setDuration] = useState('');

    const [materials, setMaterials] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showMaterialsModal, setShowMaterialsModal] = useState(false);
    const [materialTitle, setMaterialTitle] = useState('');
    const [materialType, setMaterialType] = useState('Video');
    const [materialFileUrl, setMaterialFileUrl] = useState('');
    const [submissions, setSubmissions] = useState([]);
    const [selectedMaterial, setSelectedMaterial] = useState(null);
    const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
    const [submissionFileUrl, setSubmissionFileUrl] = useState('');
    // Context
    const userRole = localStorage.getItem('role') || 'student';
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username') || 'Student';
    const email = localStorage.getItem('email') || 'N/A';
    const createdAt = localStorage.getItem('createdAt') || new Date().toISOString();

    // View
    const [currentView, setCurrentView] = useState(userRole === 'admin' ? 'admin-home' : (userRole === 'instructor' ? 'instructor-home' : 'student-home'));

    const fetchData = async () => {
        try {
            const courseRes = await API.get('/courses');
            setCourses(courseRes.data);

            const enrollRes = await API.get('/enrollments');
            setEnrollments(enrollRes.data);

            if (userRole === 'admin') {
                const statRes = await API.get('/stats');
                setStats(statRes.data);
                const usersRes = await API.get('/users');
                setUsersList(usersRes.data);
            }
        } catch (error) { toast.error("Error fetching dashboard data."); }
    };

    useEffect(() => { fetchData(); }, []);

    // --- ADMIN HANDLERS ---
    const createCourse = async (e) => {
        e.preventDefault();
        try {
            await API.post('/courses', { title, description, instructor, price, duration });
            toast.success("Course published!");
            setTitle(''); setDescription(''); setInstructor(''); setPrice(''); setDuration('');
            fetchData();
        } catch(e) { toast.error("Failed to create course"); }
    };

    const deleteCourse = async (id) => {
        if(!window.confirm("Permanently delete this course?")) return;
        try {
            await API.delete(`/courses/${id}`);
            toast.success("Course deleted");
            fetchData();
        } catch(e) { toast.error("Failed to delete"); }
    };

    const deleteUser = async (id) => {
        if(!window.confirm("Remove user account?")) return;
        try {
            await API.delete(`/users/${id}`);
            toast.success("User removed");
            fetchData();
        } catch(e) { toast.error("Failed to remove user"); }
    };

    const updateEnrollmentStatus = async (id, status) => {
        try {
            await API.put(`/enrollments/${id}/status`, { status });
            toast.success("Status updated!");
            fetchData();
        } catch(e) { toast.error("Update failed"); }
    };

    const fetchMaterials = async (courseId) => {
        try {
            const res = await API.get(`/materials/${courseId}`);
            setMaterials(res.data);
        } catch (e) { toast.error("Failed to fetch materials"); }
    };

    const openMaterialsModal = (course) => {
        setSelectedCourse(course);
        setShowMaterialsModal(true);
        fetchMaterials(course._id);
    };

    const handleUploadMaterial = async (e) => {
        e.preventDefault();
        try {
            await API.post('/materials', { courseId: selectedCourse._id, title: materialTitle, type: materialType, fileUrl: materialFileUrl });
            toast.success("Material uploaded!");
            setMaterialTitle(''); setMaterialFileUrl('');
            fetchMaterials(selectedCourse._id);
        } catch(e) { toast.error("Failed to upload material"); }
    };

    const openSubmissionsModal = async (material) => {
        setSelectedMaterial(material);
        setShowSubmissionsModal(true);
        try {
            const res = await API.get(`/submissions/${material._id}`);
            setSubmissions(res.data);
        } catch(e) { toast.error("Failed to fetch submissions"); }
    };

    const handleSubmitAssignment = async (e, assignmentId) => {
        e.preventDefault();
        if(!submissionFileUrl) return toast.error("Please provide a file URL");
        try {
            await API.post('/submissions', { assignmentId, fileUrl: submissionFileUrl });
            toast.success("Assignment submitted!");
            setSubmissionFileUrl('');
        } catch(e) { toast.error("Failed to submit assignment"); }
    };

    // --- STUDENT HANDLERS ---
    const enrollCourse = async (courseId) => {
        if(!window.confirm("Are you sure you want to enroll in this course?")) return;
        try {
            await API.post('/enrollments', { courseId });
            toast.success("Successfully enrolled! Pending approval.");
            fetchData();
        } catch(e) { toast.error(e.response?.data?.error || "Enrollment failed"); }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    // Helpers
    const isEnrolled = (courseId) => {
        return enrollments.some(e => e.courseId?._id === courseId);
    };

    const studentActiveCourses = enrollments.filter(e => e.status === 'Active' || e.status === 'Completed').length;
    const studentPendingCourses = enrollments.filter(e => e.status === 'Pending').length;
    const instructorCourses = courses.filter(c => c.createdBy === userId);

    return (
        <div className="dashboard-layout">
            <Toaster position="top-center" />
            <style>{`
                /* INDIGO & SLATE THEME */
                .dashboard-layout { display: flex; height: 100vh; width: 100vw; background: #f8fafc; font-family: 'Inter', sans-serif; color: #334155; overflow: hidden; }
                
                .sidebar { width: 250px; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; justify-content: space-between; flex-shrink: 0; z-index: 10;}
                .sidebar-top { padding: 24px 16px; }
                .sidebar-brand { font-size: 1.3rem; font-weight: 800; margin-bottom: 32px; display: flex; align-items: center; gap: 10px; color: #312e81; padding-left: 8px;}
                .sidebar-nav { display: flex; flex-direction: column; gap: 6px; }
                
                .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 8px; cursor: pointer; transition: all 0.2s; color: #64748b; font-weight: 600; border: none; background: transparent; width: 100%; text-align: left; font-size: 0.9rem;}
                .nav-item:hover { background: #f1f5f9; color: #312e81; }
                .nav-item.active { background: #eef2ff; color: #4f46e5; position: relative; box-shadow: 0 1px 2px rgba(79, 70, 229, 0.05);}
                .nav-item.active::before { content: ''; position: absolute; left: 0; top: 15%; height: 70%; width: 4px; background: #4f46e5; border-radius: 0 4px 4px 0; }
                
                .sidebar-bottom { padding: 16px; border-top: 1px solid #e2e8f0; background: #f8fafc; }
                .user-info { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
                .user-avatar { width: 36px; height: 36px; border-radius: 50%; background: #e0e7ff; color: #4f46e5; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1rem;}
                .user-details h4 { font-size: 0.9rem; margin: 0; color: #1e293b; font-weight: 700;}
                .user-details span { font-size: 0.7rem; color: #4f46e5; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
                .btn-logout { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px; background: white; color: #ef4444; border: 1px solid #fca5a5; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 0.85rem; transition: 0.2s; }
                .btn-logout:hover { background: #fef2f2; border-color: #f87171;}

                .main-content { flex: 1; padding: 32px 40px; overflow-y: auto; position: relative; }
                .header { margin-bottom: 28px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px;}
                .header h2 { font-size: 1.7rem; color: #0f172a; margin-bottom: 6px; font-weight: 800;}
                .header p { font-size: 0.95rem; color: #64748b; }
                
                .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 32px; }
                .stat-card { background: white; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0; display: flex; align-items: center; gap: 20px; border-left: 5px solid #4f46e5; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02); transition: 0.2s;}
                .stat-card.clickable { cursor: pointer; }
                .stat-card.clickable:hover { border-color: #a5b4fc; box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.08); transform: translateY(-2px);}
                .stat-icon { font-size: 2.2rem; color: #818cf8; }
                .stat-info h3 { font-size: 0.8rem; color: #64748b; margin-bottom: 6px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;}
                .stat-info p { font-size: 2rem; color: #312e81; font-weight: 800; margin: 0; line-height: 1;}

                .data-table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; border: 1px solid #e2e8f0; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);}
                .data-table th { background: #f8fafc; padding: 14px 20px; font-size: 0.8rem; color: #64748b; text-transform: uppercase; font-weight: 700; border-bottom: 1px solid #e2e8f0; text-align: left; letter-spacing: 0.5px;}
                .data-table td { padding: 16px 20px; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; color: #334155; }
                .data-table tr:hover { background: #f8fafc; }
                
                .status-badge { font-size: 0.7rem; padding: 6px 14px; border-radius: 20px; font-weight: 800; text-transform: uppercase; border: none; outline: none;}
                .status-Pending { background: #fef3c7; color: #d97706; } 
                .status-Active { background: #e0e7ff; color: #4f46e5; } 
                .status-Completed { background: #d1fae5; color: #059669; } 
                .status-Dropped { background: #fee2e2; color: #b91c1c; }

                /* Course Cards */
                .course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; padding-bottom: 30px;}
                .course-card { background: white; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; justify-content: space-between; transition: 0.3s; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);}
                .course-card:hover { border-color: #a5b4fc; box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.08); transform: translateY(-2px);}
                .c-title { font-size: 1.2rem; color: #0f172a; font-weight: 800; margin-bottom: 8px; line-height: 1.3;}
                .c-inst { font-size: 0.85rem; color: #4f46e5; font-weight: 600; margin-bottom: 12px;}
                .c-desc { font-size: 0.95rem; color: #64748b; margin-bottom: 20px; line-height: 1.5; flex: 1;}
                .c-meta { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f1f5f9; padding-top: 16px; margin-bottom: 16px;}
                .c-price { font-size: 1.2rem; font-weight: 800; color: #10b981; }
                .c-dur { font-size: 0.85rem; font-weight: 600; color: #94a3b8; background: #f8fafc; padding: 4px 10px; border-radius: 12px;}
                
                .btn-enroll { width: 100%; background: #4f46e5; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.2s;}
                .btn-enroll:hover { background: #4338ca; }
                .btn-enroll:disabled { background: #e2e8f0; color: #94a3b8; cursor: not-allowed; }

                /* Forms */
                .form-box { background: white; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 800px; margin-bottom: 30px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);}
                .input-group { display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
                .input-field { flex: 1; min-width: 200px; padding: 12px 14px; border: 1px solid #cbd5e1; border-radius: 8px; outline: none; font-size: 0.95rem; background: #f8fafc; transition: 0.2s;}
                .input-field:focus { border-color: #4f46e5; background: #ffffff; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);}
                .btn-action { background: #4f46e5; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.2s;}
                .btn-action:hover { background: #4338ca; }

                /* Profile Box */
                .profile-box { background: white; padding: 32px; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 500px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);}
                .info-row { display: flex; justify-content: space-between; padding: 16px 0; border-bottom: 1px dashed #e2e8f0;}
                .info-row:last-child { border-bottom: none; }
                .info-label { color: #64748b; font-weight: 600; font-size: 0.95rem; }
                .info-value { color: #0f172a; font-weight: 700; font-size: 0.95rem;}
                
                .bottom-nav { display: none; }

                @media (max-width: 768px) {
                    .sidebar { display: none; }
                    .main-content { padding: 20px 20px 90px 20px; } 
                    .stats-grid { grid-template-columns: 1fr; }
                    .data-table { display: block; overflow-x: auto; white-space: nowrap; }
                    
                    /* Mobile Bottom Nav */
                    .bottom-nav { 
                        display: flex; justify-content: space-around; align-items: center; 
                        position: fixed; bottom: 0; left: 0; width: 100%; 
                        background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(10px); 
                        border-top: 1px solid #e2e8f0; padding: 12px 0 calc(12px + env(safe-area-inset-bottom)) 0; 
                        z-index: 50; box-shadow: 0 -4px 15px rgba(0,0,0,0.05);
                    }
                    .nav-m { display: flex; flex-direction: column; align-items: center; gap: 4px; background: none; border: none; color: #64748b; font-size: 0.7rem; font-weight: 700; cursor: pointer;}
                    .nav-m svg { font-size: 1.4rem; }
                    .nav-m.active { color: #4f46e5; }
                }
            `}</style>

            {/* --- SIDEBAR --- */}
            <div className="sidebar">
                <div className="sidebar-top">
                    <div className="sidebar-brand"><FaGraduationCap style={{color: '#4f46e5', fontSize: '1.6rem'}}/> EduManage</div>
                    
                    <div className="sidebar-nav">
                        {userRole === 'admin' ? (
                            <>
                                <button className={`nav-item ${currentView === 'admin-home' ? 'active' : ''}`} onClick={() => setCurrentView('admin-home')}><FaChartBar /> Dashboard</button>
                                <button className={`nav-item ${currentView === 'admin-courses' ? 'active' : ''}`} onClick={() => setCurrentView('admin-courses')}><FaBook /> Course Catalog</button>
                                <button className={`nav-item ${currentView === 'admin-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('admin-enrolls')}><FaClipboardList /> Enrollments</button>
                                <button className={`nav-item ${currentView === 'admin-users' ? 'active' : ''}`} onClick={() => setCurrentView('admin-users')}><FaUsers /> Students</button>
                                <button className={`nav-item ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> Profile</button>
                            </>
                        ) : userRole === 'instructor' ? (
                            <>
                                <button className={`nav-item ${currentView === 'instructor-home' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-home')}><FaHome /> My Dashboard</button>
                                <button className={`nav-item ${currentView === 'instructor-courses' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-courses')}><FaBook /> Manage Courses</button>
                                <button className={`nav-item ${currentView === 'instructor-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-enrolls')}><FaClipboardList /> Student Enrollments</button>
                                <button className={`nav-item ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> Profile</button>
                            </>
                        ) : (
                            <>
                                <button className={`nav-item ${currentView === 'student-home' ? 'active' : ''}`} onClick={() => setCurrentView('student-home')}><FaHome /> My Dashboard</button>
                                <button className={`nav-item ${currentView === 'student-browse' ? 'active' : ''}`} onClick={() => setCurrentView('student-browse')}><FaBook /> Browse Courses</button>
                                <button className={`nav-item ${currentView === 'student-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('student-enrolls')}><FaClipboardList /> My Learning</button>
                                <button className={`nav-item ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> Profile</button>
                            </>
                        )}
                    </div>
                </div>
                <div className="sidebar-bottom">
                    <div className="user-info">
                        <div className="user-avatar">{username.charAt(0).toUpperCase()}</div>
                        <div className="user-details"><h4>{username}</h4><span>{userRole}</span></div>
                    </div>
                    <button onClick={handleLogout} className="btn-logout"><FaSignOutAlt /> Sign Out</button>
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="main-content">
                
                {/* ADMIN: DASHBOARD */}
                {currentView === 'admin-home' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Admin Overview</h2><p>Platform metrics and statistics.</p></div>
                        <div className="stats-grid">
                            <div className="stat-card clickable" onClick={() => setCurrentView('admin-courses')}><FaBook className="stat-icon" /><div className="stat-info"><h3>Active Courses</h3><p>{stats.totalCourses}</p></div></div>
                            <div className="stat-card clickable" onClick={() => setCurrentView('admin-users')}><FaUsers className="stat-icon" /><div className="stat-info"><h3>Registered Students</h3><p>{stats.totalStudents}</p></div></div>
                            <div className="stat-card clickable" onClick={() => setCurrentView('admin-enrolls')}><FaClipboardList className="stat-icon" style={{color: '#10b981'}} /><div className="stat-info"><h3>Total Enrollments</h3><p>{stats.totalEnrollments}</p></div></div>
                        </div>
                    </motion.div>
                )}

                {/* ADMIN: COURSES */}
                {currentView === 'admin-courses' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Course Catalog</h2><p>Publish and manage educational content.</p></div>
                        <div className="form-box">
                            <form onSubmit={createCourse}>
                                <div className="input-group">
                                    <input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Course Title" className="input-field" required/>
                                    <input type="text" value={instructor} onChange={e=>setInstructor(e.target.value)} placeholder="Instructor Name" className="input-field" required/>
                                </div>
                                <div className="input-group">
                                    <input type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Price (₹)" className="input-field" required/>
                                    <input type="text" value={duration} onChange={e=>setDuration(e.target.value)} placeholder="Duration (e.g. 8 Weeks)" className="input-field" required/>
                                </div>
                                <div className="input-group">
                                    <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Course Description..." className="input-field" style={{minHeight: '80px', resize: 'vertical'}} required/>
                                </div>
                                <button type="submit" className="btn-action"><FaPlus style={{marginRight:'8px'}}/> Publish Course</button>
                            </form>
                        </div>
                        <div className="course-grid">
                            {courses.map(c => (
                                <div key={c._id} className="course-card">
                                    <div>
                                        <div className="c-title">{c.title}</div>
                                        <div className="c-inst">Instructor: {c.instructor}</div>
                                        <div className="c-desc">{c.description}</div>
                                        <div className="c-meta">
                                            <span className="c-price">{parseFloat(c.price) === 0 ? 'Free' : `₹${c.price}`}</span>
                                            <span className="c-dur">{c.duration}</span>
                                        </div>
                                    </div>
                                    <button onClick={()=>deleteCourse(c._id)} className="btn-logout" style={{marginTop: '10px'}}><FaTrash /> Remove Course</button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ADMIN: ENROLLMENTS */}
                {currentView === 'admin-enrolls' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Manage Enrollments</h2><p>Review and update student enrollments.</p></div>
                        <table className="data-table">
                            <thead><tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th></tr></thead>
                            <tbody>
                                {enrollments.map(e => (
                                    <tr key={e._id}>
                                        <td><strong>{e.studentId?.username}</strong><br/><span style={{fontSize:'0.8rem', color:'#64748b'}}>{e.studentId?.email}</span></td>
                                        <td>{e.courseId?.title}</td>
                                        <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                                        <td>
                                            <select className={`status-badge status-${e.status}`} value={e.status} onChange={(ev) => updateEnrollmentStatus(e._id, ev.target.value)} style={{cursor: 'pointer'}}>
                                                <option value="Pending">Pending</option>
                                                <option value="Active">Active</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Dropped">Dropped</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </motion.div>
                )}

                {/* ADMIN: USERS */}
                {currentView === 'admin-users' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Registered Students</h2><p>Manage user accounts on the platform.</p></div>
                        <table className="data-table">
                            <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr></thead>
                            <tbody>
                                {usersList.map(u => (
                                    <tr key={u._id}>
                                        <td><strong>{u.username}</strong></td>
                                        <td>{u.email}</td>
                                        <td><span className={`status-badge status-${u.role === 'admin' ? 'Dropped' : 'Active'}`}>{u.role}</span></td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button onClick={() => deleteUser(u._id)} disabled={u._id === userId} style={{color: u._id === userId ? '#cbd5e1' : '#ef4444', cursor: u._id === userId ? 'not-allowed' : 'pointer', border:'none', background:'none', fontSize: '1.2rem'}}><FaTrash/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </motion.div>
                )}

                {/* INSTRUCTOR: HOME */}
                {currentView === 'instructor-home' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Instructor Dashboard</h2><p>Welcome, {username}.</p></div>
                        <div className="stats-grid">
                            <div className="stat-card clickable" onClick={() => setCurrentView('instructor-courses')}><FaBook className="stat-icon" /><div className="stat-info"><h3>My Courses</h3><p>{instructorCourses.length}</p></div></div>
                            <div className="stat-card clickable" onClick={() => setCurrentView('instructor-enrolls')}><FaClipboardList className="stat-icon" style={{color: '#f59e0b'}} /><div className="stat-info"><h3>Pending Approvals</h3><p>{enrollments.filter(e => e.status === 'Pending').length}</p></div></div>
                        </div>
                    </motion.div>
                )}

                {/* INSTRUCTOR: COURSES */}
                {currentView === 'instructor-courses' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Manage My Courses</h2><p>Publish and manage your course materials.</p></div>
                        <div className="form-box">
                            <form onSubmit={createCourse}>
                                <div className="input-group">
                                    <input type="text" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Course Title" className="input-field" required/>
                                    <input type="text" value={instructor} onChange={e=>setInstructor(e.target.value)} placeholder="Instructor Name" className="input-field" required/>
                                </div>
                                <div className="input-group">
                                    <input type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Price (₹)" className="input-field" required/>
                                    <input type="text" value={duration} onChange={e=>setDuration(e.target.value)} placeholder="Duration (e.g. 8 Weeks)" className="input-field" required/>
                                </div>
                                <div className="input-group">
                                    <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Course Description..." className="input-field" style={{minHeight: '80px', resize: 'vertical'}} required/>
                                </div>
                                <button type="submit" className="btn-action"><FaPlus style={{marginRight:'8px'}}/> Publish Course</button>
                            </form>
                        </div>
                        <div className="course-grid">
                            {instructorCourses.map(c => (
                                <div key={c._id} className="course-card">
                                    <div>
                                        <div className="c-title">{c.title}</div>
                                        <div className="c-meta">
                                            <span className="c-price">{parseFloat(c.price) === 0 ? 'Free' : `₹${c.price}`}</span>
                                            <span className="c-dur">{c.duration}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                                        <button onClick={()=>openMaterialsModal(c)} className="btn-enroll"><FaBook style={{marginRight:'5px'}}/> Manage Materials</button>
                                        <button onClick={()=>deleteCourse(c._id)} className="btn-logout"><FaTrash /> Remove Course</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* INSTRUCTOR: ENROLLMENTS */}
                {currentView === 'instructor-enrolls' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Student Enrollments</h2><p>Review and approve enrollments for your courses.</p></div>
                        <table className="data-table">
                            <thead><tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th></tr></thead>
                            <tbody>
                                {enrollments.map(e => (
                                    <tr key={e._id}>
                                        <td><strong>{e.studentId?.username}</strong><br/><span style={{fontSize:'0.8rem', color:'#64748b'}}>{e.studentId?.email}</span></td>
                                        <td>{e.courseId?.title}</td>
                                        <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                                        <td>
                                            <select className={`status-badge status-${e.status}`} value={e.status} onChange={(ev) => updateEnrollmentStatus(e._id, ev.target.value)} style={{cursor: 'pointer'}}>
                                                <option value="Pending">Pending</option>
                                                <option value="Active">Active</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Dropped">Dropped</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                                {enrollments.length === 0 && <tr><td colSpan="4" style={{textAlign:'center'}}>No enrollments yet.</td></tr>}
                            </tbody>
                        </table>
                    </motion.div>
                )}

                {/* STUDENT: HOME */}
                {currentView === 'student-home' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Welcome back, {username}!</h2><p>Track your learning progress.</p></div>
                        <div className="stats-grid">
                            <div className="stat-card clickable" onClick={() => setCurrentView('student-enrolls')}><FaBook className="stat-icon" /><div className="stat-info"><h3>Active Courses</h3><p>{studentActiveCourses}</p></div></div>
                            <div className="stat-card clickable" onClick={() => setCurrentView('student-enrolls')}><FaClipboardList className="stat-icon" style={{color: '#f59e0b'}} /><div className="stat-info"><h3>Pending Approvals</h3><p>{studentPendingCourses}</p></div></div>
                            <div className="stat-card clickable" onClick={() => setCurrentView('student-browse')} style={{background: '#eef2ff', borderColor: '#c7d2fe'}}>
                                <FaPlus className="stat-icon" style={{color: '#4f46e5'}}/>
                                <div className="stat-info"><h3>Explore</h3><p style={{fontSize:'1.2rem'}}>New Courses</p></div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* STUDENT: BROWSE COURSES */}
                {currentView === 'student-browse' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>Browse Courses</h2><p>Discover new topics and enhance your skills.</p></div>
                        <div className="course-grid">
                            {courses.map(c => {
                                const enrolled = isEnrolled(c._id);
                                return (
                                    <div key={c._id} className="course-card">
                                        <div>
                                            <div className="c-title">{c.title}</div>
                                            <div className="c-inst">Instructor: {c.instructor}</div>
                                            <div className="c-desc">{c.description}</div>
                                            <div className="c-meta">
                                                <span className="c-price">{parseFloat(c.price) === 0 ? 'Free' : `₹${c.price}`}</span>
                                                <span className="c-dur">{c.duration}</span>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => !enrolled && enrollCourse(c._id)} 
                                            className="btn-enroll" 
                                            disabled={enrolled}
                                        >
                                            {enrolled ? <><FaCheckCircle style={{marginRight:'5px'}}/> Enrolled</> : 'Enroll Now'}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </motion.div>
                )}

                {/* STUDENT: MY ENROLLMENTS */}
                {currentView === 'student-enrolls' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>My Learning</h2><p>Courses you have registered for.</p></div>
                        {enrollments.length === 0 ? (
                            <p style={{color: '#64748b'}}>You haven't enrolled in any courses yet. Go to Browse Courses!</p>
                        ) : (
                            <table className="data-table">
                                <thead><tr><th>Course</th><th>Instructor</th><th>Enrolled On</th><th>Status</th></tr></thead>
                                <tbody>
                                    {enrollments.map(e => (
                                        <tr key={e._id}>
                                            <td><strong>{e.courseId?.title}</strong></td>
                                            <td>{e.courseId?.instructor}</td>
                                            <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                                            <td>
                                                <span className={`status-badge status-${e.status}`}>{e.status}</span>
                                                {(e.status === 'Active' || e.status === 'Completed') && (
                                                    <button onClick={() => openMaterialsModal(e.courseId)} className="btn-action" style={{marginLeft: '10px', padding: '6px 12px', fontSize: '0.8rem'}}>View Materials</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </motion.div>
                )}

                {/* SHARED: PROFILE */}
                {currentView === 'profile' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="header"><h2>User Profile</h2><p>Your account information.</p></div>
                        <div className="profile-box">
                            <div className="info-row"><span className="info-label">Account ID</span><span className="info-value" style={{color: '#94a3b8', fontSize: '0.8rem'}}>{userId}</span></div>
                            <div className="info-row"><span className="info-label">Username</span><span className="info-value">{username}</span></div>
                            <div className="info-row"><span className="info-label">Email Address</span><span className="info-value">{email}</span></div>
                            <div className="info-row"><span className="info-label">Role</span><span className="info-value" style={{color: '#4f46e5', textTransform: 'uppercase'}}>{userRole}</span></div>
                            <div className="info-row"><span className="info-label">Joined On</span><span className="info-value">{new Date(createdAt).toLocaleDateString()}</span></div>
                        </div>
                    </motion.div>
                )}

            </div>

            {/* MODALS */}
            {showMaterialsModal && selectedCourse && (
                <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:100, display:'flex', justifyContent:'center', alignItems:'center'}}>
                    <div className="form-box" style={{width:'90%', maxWidth:'800px', maxHeight:'90vh', overflowY:'auto'}}>
                        <div className="header" style={{display:'flex', justifyContent:'space-between'}}>
                            <h2>Materials: {selectedCourse.title}</h2>
                            <button onClick={()=>setShowMaterialsModal(false)} style={{background:'none', border:'none', fontSize:'1.5rem', cursor:'pointer'}}><FaTimes /></button>
                        </div>
                        
                        {(userRole === 'instructor' || userRole === 'admin') && (
                            <form onSubmit={handleUploadMaterial} style={{marginBottom:'20px', paddingBottom:'20px', borderBottom:'1px solid #e2e8f0'}}>
                                <h4>Add Material</h4>
                                <div className="input-group">
                                    <input type="text" value={materialTitle} onChange={e=>setMaterialTitle(e.target.value)} placeholder="Title" className="input-field" required/>
                                    <select value={materialType} onChange={e=>setMaterialType(e.target.value)} className="input-field">
                                        <option value="Video">Video</option>
                                        <option value="Notes">Notes</option>
                                        <option value="Assignment">Assignment</option>
                                    </select>
                                </div>
                                <div className="input-group">
                                    <input type="url" value={materialFileUrl} onChange={e=>setMaterialFileUrl(e.target.value)} placeholder="File URL (e.g. YouTube, GDrive)" className="input-field" required/>
                                    <button type="submit" className="btn-action"><FaPlus style={{marginRight:'8px'}}/> Upload</button>
                                </div>
                            </form>
                        )}
                        
                        <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
                            {materials.map(m => (
                                <div key={m._id} style={{padding:'15px', border:'1px solid #e2e8f0', borderRadius:'8px', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                    <div>
                                        <strong style={{fontSize:'1.1rem'}}>{m.title}</strong>
                                        <span className={`status-badge`} style={{marginLeft:'10px', background:'#eef2ff', color:'#4f46e5'}}>{m.type}</span>
                                        <div style={{marginTop:'8px'}}>
                                            <a href={m.fileUrl} target="_blank" rel="noreferrer" style={{color:'#4f46e5', fontWeight:'bold', textDecoration:'none', display:'flex', alignItems:'center', gap:'5px'}}><FaEye /> View Content</a>
                                        </div>
                                    </div>
                                    
                                    {m.type === 'Assignment' && userRole === 'student' && (
                                        <form onSubmit={(e) => handleSubmitAssignment(e, m._id)} style={{display:'flex', gap:'10px'}}>
                                            <input type="url" placeholder="Your Submission URL" value={submissionFileUrl} onChange={e=>setSubmissionFileUrl(e.target.value)} className="input-field" style={{minWidth:'200px'}} required/>
                                            <button type="submit" className="btn-action">Submit</button>
                                        </form>
                                    )}
                                    
                                    {m.type === 'Assignment' && (userRole === 'instructor' || userRole === 'admin') && (
                                        <button onClick={()=>openSubmissionsModal(m)} className="btn-enroll" style={{width:'auto', padding:'8px 16px'}}>View Submissions</button>
                                    )}
                                </div>
                            ))}
                            {materials.length === 0 && <p style={{color:'#64748b'}}>No materials found for this course.</p>}
                        </div>
                    </div>
                </div>
            )}

            {showSubmissionsModal && selectedMaterial && (
                <div style={{position:'fixed', top:0, left:0, width:'100vw', height:'100vh', background:'rgba(0,0,0,0.5)', zIndex:101, display:'flex', justifyContent:'center', alignItems:'center'}}>
                    <div className="form-box" style={{width:'90%', maxWidth:'600px', maxHeight:'90vh', overflowY:'auto'}}>
                        <div className="header" style={{display:'flex', justifyContent:'space-between'}}>
                            <h2>Submissions: {selectedMaterial.title}</h2>
                            <button onClick={()=>setShowSubmissionsModal(false)} style={{background:'none', border:'none', fontSize:'1.5rem', cursor:'pointer'}}><FaTimes /></button>
                        </div>
                        <table className="data-table">
                            <thead><tr><th>Student</th><th>Submitted On</th><th>File</th></tr></thead>
                            <tbody>
                                {submissions.map(s => (
                                    <tr key={s._id}>
                                        <td><strong>{s.studentId?.username}</strong><br/><span style={{fontSize:'0.8rem', color:'#64748b'}}>{s.studentId?.email}</span></td>
                                        <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                                        <td><a href={s.fileUrl} target="_blank" rel="noreferrer" style={{color:'#4f46e5', fontWeight:'bold'}}>View Submission</a></td>
                                    </tr>
                                ))}
                                {submissions.length === 0 && <tr><td colSpan="3" style={{textAlign:'center'}}>No submissions yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* --- MOBILE BOTTOM NAV --- */}
            <div className="bottom-nav">
                {userRole === 'admin' ? (
                    <>
                        <button className={`nav-m ${currentView === 'admin-home' ? 'active' : ''}`} onClick={() => setCurrentView('admin-home')}><FaChartBar /> <span>Dash</span></button>
                        <button className={`nav-m ${currentView === 'admin-courses' ? 'active' : ''}`} onClick={() => setCurrentView('admin-courses')}><FaBook /> <span>Courses</span></button>
                        <button className={`nav-m ${currentView === 'admin-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('admin-enrolls')}><FaClipboardList /> <span>Enrolls</span></button>
                        <button className={`nav-m ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> <span>Profile</span></button>
                    </>
                ) : userRole === 'instructor' ? (
                    <>
                        <button className={`nav-m ${currentView === 'instructor-home' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-home')}><FaHome /> <span>Dash</span></button>
                        <button className={`nav-m ${currentView === 'instructor-courses' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-courses')}><FaBook /> <span>Courses</span></button>
                        <button className={`nav-m ${currentView === 'instructor-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('instructor-enrolls')}><FaClipboardList /> <span>Enrolls</span></button>
                        <button className={`nav-m ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> <span>Profile</span></button>
                    </>
                ) : (
                    <>
                        <button className={`nav-m ${currentView === 'student-home' ? 'active' : ''}`} onClick={() => setCurrentView('student-home')}><FaHome /> <span>Home</span></button>
                        <button className={`nav-m ${currentView === 'student-browse' ? 'active' : ''}`} onClick={() => setCurrentView('student-browse')}><FaBook /> <span>Browse</span></button>
                        <button className={`nav-m ${currentView === 'student-enrolls' ? 'active' : ''}`} onClick={() => setCurrentView('student-enrolls')}><FaClipboardList /> <span>Learning</span></button>
                        <button className={`nav-m ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}><FaUserAlt /> <span>Profile</span></button>
                    </>
                )}
            </div>

        </div>
    );
};

export default Dashboard;