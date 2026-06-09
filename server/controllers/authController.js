//Controller functions are functions that handle request & response logic.
//They sit between:Route (URL),Model (database)
//Flow:-Client → Route → Controller → Model → Database
//                             ↓
//                          Response

//A controller function:-
// Receives request (req)
// Processes logic
// Talks to database (via model)
// Sends response (res)

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';
import { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } from '../config/emailTemplates.js';


//it is user registration controller function
export const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: 'Missing Details' })
    };

    try {
        //find if user already exist so we find it here.
        const existingUser = await userModel.findOne({ email })
        //if user already exist then return because you does not need to create password or anything
        if (existingUser) {
            return res.json({ success: false, message: "User already exist" });
        }
        //if new user then create password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        //create user for database with name email,password not otp or other because they are default
        const user = new userModel({ name, email, password: hashedPassword });
        //to store user in database.
        await user.save();

        //now we have to create one token for authentication and send this token using cookies.
        //jwt.sign()-->Used to generate a token
        //process.env.JWT_SECRET-->Used to encrypt/sign the token.

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        //after generating token we have to send this token to user in the response and in response we add the cookie.so using cookie we Sends a cookie to the browser named "token".
        res.cookie('token', token, {
            httpOnly: true,//so only http req can access this. Cookie cannot be accessed by JavaScript (frontend).Protects from XSS attacks.
            secure: process.env.NODE_ENV === 'production',//Cookie sent only over HTTPS In development(localhost) → false,In production(live server) → true
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',//Controls cross-site cookie behavior. Values:"strict" → only same website (safe),"lax" → some cross-site allowed,"none" → full cross-site (needs secure: true)
            maxAge: 7 * 24 * 60 * 60 * 1000,

        });

        //sending welcome email
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Welcome to mern-auth',
            text: `Welcome to mern-auth website. Your account has been created with email id: ${email}`
        }
        //it will generate email
        await transporter.sendMail(mailOptions);

        //return response
        return res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message })
    }


}

//it is user login controller function

export const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.json({ success: false, message: 'Email and password are required' })
    };

    try {
        const user = await userModel.findOne({ email });
        //if user not available
        if (!user) {
            return res.json({ success: false, message: 'invalid Email' })
        }
        //it will compare password user provide with database password for same email  
        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid password' })
        }
        //so if you come till this line it means email and password are valid so you allow you to login.
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        //return response
        return res.json({ success: true });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

//it is user logout controller function

export const logout = async (req, res) => {
    try {
        //for logout we have to only clear cookie from the response.It deletes the cookie from browser
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })//why we have to send properties not just only cookie name?
        //because if only name is provided then it overide the cookie with an expire date.
        //Cookies are identified by:name,path,domain,security settings,If any options differs → browser treats it as different cookie.
        return res.json({ success: true, message: "Logged Out" })
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
//send verification OTP to the user's Email
export const sendVerifyOtp = async (req, res) => {
    try {
        //first we have to get user id to verify user
        //we get userid from token which is store in cookie so we need middleware 
        const userId = req.user.id;
        const user = await userModel.findById(userId);
        if (user.isAccountVerified) {
            return res.json({ success: false, message: "Account already verified" })
        }
        //generate otp and send to user's emailid
        const otp = String(Math.floor(100000 + Math.random() * 900000))//is used to generate a random 6-digit number in string form.
        user.verifyOtp = otp;

        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

        await user.save();


        const mailOption = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Account Verification OTP',
            // text: `Your OTP is ${otp} . Verifiy your account using this OTP.`,
            html: EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
        }
        await transporter.sendMail(mailOption);
        res.json({ success: true, message: 'Verification OTP Sent on Email' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}
//verify Email account using OTP
export const verifyEmail = async (req, res) => {
    const userId = req.user.id;
    const { otp } = req.body;
    if (!userId || !otp) {
        return res.json({ success: false, message: 'Missing Details' });
    }
    try {
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        if (!user.verifyOtp || user.verifyOtp.toString() !== otp.toString()) {
            return res.json({ success: false, message: "Invalid OTP" });
        }
        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' });
        }
        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.json({ success: true, message: 'Email verified successfully' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

//check user is already logged in or not
//before execution of this function userAuth middleware execute first.
export const isAuthenticated = async (req, res) => {
    try {
        return res.json({ success: true });
    } catch (error) {
        res.json({ success: true, message: error.message })
    }
}
//send password reset OTP
export const sendResetOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.json({ success: false, message: 'Email is required.' })
    }
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;
        await user.save();
        const mailOption = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Password Reset OTP',
            // text:`Your OTP for resetting your password is ${otp} . Use this OTP to proceed with resetting your password.`
            html: PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)
        }
        await transporter.sendMail(mailOption);
        return res.json({ success: true, message: 'OTP sent to your email' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}
//Reset User Password
export const resertPassword = async (req, res) => {
    //to reset passwore we need email ,otp,newPassword
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
        return res.json({ success: false, message: 'Email,OTP and password are  required' });
    }
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }
        if (user.resetOtp === "" || user.resetOtp !== otp) {
            return res.json({ success: false, message: 'Invalid OTP' });
        }
        if (user.resetOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOtp = '';
        user.resetOtpExpireAt = 0;
        await user.save();
        return res.json({ success: true, message: 'Password has been reset successfully' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }

}
//after all this we have to create API Endpoint using controller function,for that we create routes.

