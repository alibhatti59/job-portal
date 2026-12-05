import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import NotFound from './pages/NotFound'
import MyApplications from './pages/student/MyApplications'
import ProofProfile from './pages/student/ProofProfile'
import PostJob from './pages/company/PostJob'
import MyJobs from './pages/company/MyJobs'
import Review from './pages/company/Review'
import Dashboard from './pages/admin/Dashboard'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/profile/:id" element={<ProofProfile />} />
          <Route path="/my-applications" element={<ProtectedRoute roles={['student']}><MyApplications /></ProtectedRoute>} />
          <Route path="/company/post" element={<ProtectedRoute roles={['company']}><PostJob /></ProtectedRoute>} />
          <Route path="/company/jobs" element={<ProtectedRoute roles={['company']}><MyJobs /></ProtectedRoute>} />
          <Route path="/company/jobs/:id/review" element={<ProtectedRoute roles={['company']}><Review /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Dashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
