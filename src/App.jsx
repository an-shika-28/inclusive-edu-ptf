
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import TeacherDashboard from './pages/TeacherDashboard'
import StudentDashboard from './pages/StudentDashboard'
import WorkspacePage from './pages/WorkspacePage'
import NotFoundPage from './pages/NotFoundPage'
import RequireAuth from './components/RequireAuth'

function LegacyLoginRedirect() {
  const location = useLocation()
  const requestedRole = new URLSearchParams(location.search).get('role')

  return (
    <Navigate
      to={requestedRole === 'teacher' ? '/teacher/login' : '/student/login'}
      replace
      state={location.state}
    />
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LegacyLoginRedirect />} />
        <Route
          path="/student/login"
          element={<LoginPage role="student" mode="login" />}
        />
        <Route
          path="/teacher/login"
          element={<LoginPage role="teacher" mode="login" />}
        />
        <Route
          path="/student/signup"
          element={<LoginPage role="student" mode="signup" />}
        />
        <Route
          path="/teacher/signup"
          element={<LoginPage role="teacher" mode="signup" />}
        />
        <Route
          path="/teacher"
          element={
            <RequireAuth role="teacher">
              <TeacherDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/student"
          element={
            <RequireAuth role="student">
              <StudentDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/workspace/:materialId"
          element={
            <RequireAuth>
              <WorkspacePage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
