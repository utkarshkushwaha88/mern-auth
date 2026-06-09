import React from 'react'
import { Routes ,Route} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import EmailVerify from './pages/EmailVerify'
import ResetPassword from './pages/ResetPassword'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  return (
    <div >
      <ToastContainer/>
      <Routes>
            <Route path='/' element={<Home/>}/>
            <Route path='/login' element={<Login/>}/>
            <Route path='/email-verify' element={<EmailVerify/>}/>
            <Route path='/reset-password' element={<ResetPassword/>}/>
      </Routes>
    </div>
  )
}

export default App

// components/

// 👉 Contains reusable UI parts
// Examples:
// Navbar

// 2. pages/

// 👉 Contains full pages (screens) of your app

// Examples:
// Home page
// Login page

// 3. context/

// 👉 Contains global state logic

// Examples:
// AuthContext (user login)
// ThemeContext
// AppContext

// 4. assets/

// 👉 Contains static files

// Examples:
// Images
// Icons