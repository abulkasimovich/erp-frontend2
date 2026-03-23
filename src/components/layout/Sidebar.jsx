import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, GraduationCap, BookOpen,
  School, DoorOpen, UsersRound, CalendarCheck,
  FileText, LogOut, BookCheck
} from 'lucide-react'
import styles from './Sidebar.module.css'

const navItems = [
  { to: '/', icon: <LayoutDashboard size={16} />, label: 'MENU' },
  { to: '/rooms', icon: <DoorOpen size={16} />, label: 'ROOMS' },
  { to: '/groups', icon: <UsersRound size={16} />, label: 'GROUPS' },
  { to: '/teachers', icon: <GraduationCap size={16} />, label: "TEACHERS" },
  { to: '/users', icon: <Users size={16} />, label: 'USERS' },
  { to: '/students', icon: <School size={16} />, label: "STUDENTS" },
  { to: '/courses', icon: <BookOpen size={16} />, label: 'COURSES' },
  { to: '/lessons', icon: <CalendarCheck size={16} />, label: 'LESSONS' },
  { to: '/homework', icon: <FileText size={16} />, label: "HOMEWORK" },
  { to: '/attendance', icon: <BookCheck size={16} />, label: 'ATTENDANCE' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3L2 8L12 13L22 8L12 3Z" fill="white" opacity="0.9" />
            <path d="M2 16L12 21L22 16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
            <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <div className={styles.logoName}>CRM EDU</div>
          <div className={styles.logoRole}>ADMIN PANEL</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.bottom}>
        <div className={styles.userInfo}>
          <div className={styles.userAvatar}>
            {user?.fullName?.[0] ?? 'A'}
          </div>
          <div className={styles.userMeta}>
            <div className={styles.userName}>{user?.fullName ?? 'Admin'}</div>
            <div className={styles.userRole}>{user?.role ?? 'ADMIN'}</div>
          </div>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}
