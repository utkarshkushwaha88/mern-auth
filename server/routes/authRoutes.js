//In this we have to create one router using express router  .

import express from 'express'
import { isAuthenticated, login, logout, register, resertPassword, sendResetOtp, sendVerifyOtp, verifyEmail } from '../controllers/authController.js';
import userAuth from '../middleware/userAuth.js';

const authRouter=express.Router();//means you are creating a new router instance in Express.Router() is used to create a mini route handler (like a modular version of your main app).authRouter → handles authentication routes.

//whenever you hit the /register it will execute the register controller.same for other two.
authRouter.post('/register',register);//means you're defining a POST route for user registration.
authRouter.post('/login',login);
authRouter.post('/logout',logout);
authRouter.post('/send-verify-otp',userAuth,sendVerifyOtp);//is defining a POST API route in Express with middleware + controller.
// Client Request
//      ↓
// userAuth (verify token)
//      ↓ (if valid)
// sendVerifyOtp (send OTP)
//      ↓
// Response

authRouter.post('/verify-account',userAuth,verifyEmail);
//defines a route to check whether a user is authenticated or not.
// It usually:
// Checks JWT token / cookies
// Verifies if user is logged in
// If authentication fails → it stops request and sends error.
// If success → it calls next() and moves forward
// This route is a "login status checker" API that tells frontend whether the user is authenticated or not.
authRouter.get('/is-auth',userAuth,isAuthenticated);
//we created another API that will send the password reset OTP.
authRouter.post('/send-reset-otp' ,sendResetOtp);
//this API reset password 
authRouter.post('/reset-password',resertPassword);
//return user details

export default authRouter; 
