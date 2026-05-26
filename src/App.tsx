import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ActiveSession } from './components/ActiveSession'
import { Dashboard } from './components/Dashboard'
import { DayDetail } from './components/DayDetail'
import { HistoryList } from './components/HistoryList'
import { Layout } from './components/Layout'
import { StandardsPanel } from './components/StandardsPanel'
import { WeekGrid } from './components/WeekGrid'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="week/:weekNumber" element={<WeekGrid />} />
          <Route path="day/:weekNumber/:dayNumber" element={<DayDetail />} />
          <Route
            path="session/:weekNumber/:dayNumber/:sessionId"
            element={<ActiveSession />}
          />
          <Route path="standards" element={<StandardsPanel />} />
          <Route path="history" element={<HistoryList />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
