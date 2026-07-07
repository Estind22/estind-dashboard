import React from 'react'

function InnerDashboardLayout({ children }) {
    return (
        <div className='w-full max-w-full p-1 sm:p-4 scroll-smooth'>
            {children}
        </div>
    )
}

export default InnerDashboardLayout
