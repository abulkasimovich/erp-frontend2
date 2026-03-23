import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { StatCard, Card } from '../components/ui'
import Snowfall from '../components/layout/Snowfall'
import { Users, GraduationCap, School, BookOpen, UsersRound, ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './Dashboard.module.css'

function Calendar() {
  const today = new Date()
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() })

  const monthNames = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
  ]
  const dayNames = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

  const firstDay = new Date(current.year, current.month, 1)
  const lastDay = new Date(current.year, current.month + 1, 0)

  // Monday-based week start
  let startDow = firstDay.getDay() - 1
  if (startDow < 0) startDow = 6

  const cells = []
  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(d)

  const isToday = (d) =>
    d &&
    d === today.getDate() &&
    current.month === today.getMonth() &&
    current.year === today.getFullYear()

  const prev = () => {
    setCurrent(c => {
      const m = c.month - 1
      return m < 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: m }
    })
  }
  const next = () => {
    setCurrent(c => {
      const m = c.month + 1
      return m > 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: m }
    })
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.calHeader}>
        <button className={styles.calNav} onClick={prev}><ChevronLeft size={16} /></button>
        <span className={styles.calTitle}>{monthNames[current.month]} {current.year}</span>
        <button className={styles.calNav} onClick={next}><ChevronRight size={16} /></button>
      </div>
      <div className={styles.calGrid}>
        {dayNames.map(d => (
          <div key={d} className={styles.calDayName}>{d}</div>
        ))}
        {cells.map((d, i) => (
          <div
            key={i}
            className={`${styles.calCell} ${d ? styles.calCellActive : ''} ${isToday(d) ? styles.calToday : ''}`}
          >
            {d}
          </div>
        ))}
      </div>
      <div className={styles.calFooter}>
        Today: {today.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()



  const hour = new Date().getHours()
  const greeting = hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING"

  return (
    <div>
      <div className={styles.welcome}>
        <div>
          <h1 className={styles.welcomeTitle}>{greeting}, {user?.fullName?.split(' ')[0] ?? 'Abbosbek'}</h1>
          <p className={styles.welcomeSub}>The overall system status is shown below.</p>
        </div>
      </div>


      <div className={styles.infoGrid}>
        <Card padding>
          <Calendar />
        </Card>
      </div>
    </div>
  )
}
