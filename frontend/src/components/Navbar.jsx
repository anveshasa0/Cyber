import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container">
                <Link to="/" className="navbar-brand">
                    Cyber Defender
                </Link>
                <div className="navbar-nav">
                    {user ? (
                        <>
                            {user.isAdmin ? (
                                <Link to="/admin" className="nav-link">Admin Dashboard</Link>
                            ) : (
                                <>
                                    <Link to="/dashboard" className="nav-link">My Dashboard</Link>
                                    <Link to="/submit-complaint" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>Report Crime</Link>
                                </>
                            )}
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.4rem 1rem' }}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
