import { Link, useLocation, useNavigate } from 'react-router';
import React, { useRef, useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import NotificationsDropdown from '../components/NotificationsDropdown';

const Navbar: React.FC = () => {
    const location = useLocation();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const logout = useAuthStore(state => state.logout);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        }
        if (dropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [dropdownOpen]);

    const handleLogout = () => {
        logout();
        localStorage.removeItem('token');
        navigate('/login');
    };

    return <>
        <nav className="glass-effect sticky top-0 z-50 border-b border-gray-200 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-7">
                        <div className="flex items-center">
                            <span className="text-2xl font-bold gradient-text">CRM</span>
                        </div>
                        
                        <div className="hidden md:flex items-center space-x-1">
                            <Link to={`/`} className={`px-3 py-2 rounded-lg text-sm font-medium ${location.pathname === "/" ? ' text-gray-900 bg-blue-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}>Dashboard</Link>
                            <Link to={`/projects`}className={`px-3 py-2 rounded-lg text-sm font-medium  ${location.pathname.startsWith("/projects") ? ' text-gray-900 bg-blue-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}>Projects</Link>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                        <button className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100">
                            <i data-feather="search" className="w-5 h-5"></i>
                        </button>
                        
                        <NotificationsDropdown />
                        
                        <div className="relative ml-3" ref={dropdownRef}>
                            <div className="flex items-center space-x-2">
                                <button
                                    className="flex text-sm rounded-full focus:outline-none cursor-pointer"
                                    onClick={() => setDropdownOpen((open) => !open)}
                                    aria-haspopup="true"
                                    aria-expanded={dropdownOpen}
                                >
                                    <img className="h-8 w-8 rounded-full" src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="User profile"/>
                                </button>
                                <i data-feather="chevron-down" className="hidden md:inline-block w-4 h-4 text-gray-500"></i>
                            </div>
                            {dropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-gray-100 ring-opacity-5 py-1 z-50 animate-fade-in border border-gray-200">
                                    <Link to="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</Link>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        <button className="md:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none mobile-menu-button">
                            <i data-feather="menu" className="w-5 h-5"></i>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    </>
}

export default Navbar;