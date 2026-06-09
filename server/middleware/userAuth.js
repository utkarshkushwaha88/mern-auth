import jwt from "jsonwebtoken";
//"next" will execute controller function 
const userAuth=async (req,res,next) => {
    const {token}=req.cookies;
    if(!token){
        return res.json({success:false,message:'Not Authorized. Login Again'})
    }
    try {
        //decode token getting from cookies
        const tokenDecode=jwt.verify(token,process.env.JWT_SECRET);//if token is valid then return decoded payload.

        if(tokenDecode.id){
            req.user = tokenDecode;
        }
        else{
            return res.json({success:false,message:'Not Authorized.Login Again'});
        }
        next();
    } catch (error) {
        return res.json({success:false,message:error.message});
    }
}

export default userAuth;