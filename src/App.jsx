import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppDataProvider } from './context/AppDataContext.jsx'
import { Layout } from './components/Layout.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { Problems } from './pages/Problems.jsx'
import { DayA } from './pages/DayA.jsx'
import { DayB } from './pages/DayB.jsx'
import { Weekend } from './pages/Weekend.jsx'
import { Patterns } from './pages/Patterns.jsx'
import { Settings } from './pages/Settings.jsx'

export default function App() {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="problems" element={<Problems />} />
            <Route path="day-a" element={<DayA />} />
            <Route path="day-b" element={<DayB />} />
            <Route path="weekend" element={<Weekend />} />
            <Route path="patterns" element={<Patterns />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppDataProvider>
  )
}
