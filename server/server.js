import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";

const app=express();
const port=process.env.PORT || 4000;//this will run on port given in .env and if it is not given then on 4000;

connectDB();

app.use(express.json());//This line is a middleware in Express.js used to parse incoming JSON data from client requests.It tells your server:“If a request contains JSON data, convert it into a JavaScript object and put it inside req.body” .
app.use(cookieParser());//This is a middleware in Express.js that helps your server read cookies sent by the client (browser).Common uses:authentication (JWT token),session management,user preferences.
app.use(cors({
  origin: "http://localhost:5173", // ✅ exact frontend URL
  credentials: true               // ✅ allow cookies
}));//This line is middleware in Express.js using the cors package to allow cross-origin requests with credentials (cookies, auth headers, etc.).It enables your backend to accept requests from another origin (like your frontend) and allows sending cookies or authentication data along with the request.What does credentials: true mean?It allows:Cookies to be sent,Authorization headers,Session data.“Allow other websites to send requests with cookies/auth data to my server” .

//API Endpoints
app.get('/',(req,res)=>res.send("API WORKING..."));   
app.use('/api/auth',authRouter) ;//is mounting your router to a base path.
// 
//  /api/auth  ─────▶ authRouter
//                          ↓
//                      /register
//                      /login
//                      /logout

app.use('/api/user',userRouter)

app.listen(port,()=>console.log(`Server started on port :${port}`));//This line is used to start your backend server using Express.js.It tells your app:“Start listening for incoming requests on this port”.

