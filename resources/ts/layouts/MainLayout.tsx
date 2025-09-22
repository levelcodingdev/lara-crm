import { Outlet, Navigate, useLocation } from "react-router";
import Navbar from "./Navbar";
import { useAuthStore } from '../store/authStore';

const MainLayout = () => {
    const user = useAuthStore(state => state.user);


    if (!user) {
        return;
    }

    return (
        <>
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
                <Outlet />
            </main>
        </>
    );
};

export default MainLayout;