import React from 'react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { Outlet } from 'react-router-dom';

export function Layout() {
    return (
        <div className="flex h-screen bg-background">
            <Sidebar />

            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <div className="flex-1 overflow-y-auto pb-20 md:pb-0 scroll-smooth">
                    <Outlet />
                </div>
            </main>

            <Navbar />
        </div>
    );
}
