
import './App.css'

import { AuthProvider } from './context/AuthContext'
import { useLocation } from 'react-router-dom'

import Header from './component/layout/Header'
import AppRoutes from './routes/AppRoutes'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AppContent() {
  const location = useLocation()
  const isAdminPage = location.pathname.startsWith('/admin')

  return (
    <>
      {!isAdminPage && <Header />}
        <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />
      <AppRoutes />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
        <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="colored"
      />
      <AppContent />
    </AuthProvider>
  )
}

export default App
