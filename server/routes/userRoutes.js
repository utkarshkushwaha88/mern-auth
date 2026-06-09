import express from 'express';
import userAuth from '../middleware/userAuth.js';
import { getUserData } from '../controllers/userController.js';

const userRouter=express.Router();

userRouter.get('/data',userAuth,getUserData);//This route says:
// “Only authenticated users can access /data and get their user information.”
export default userRouter;