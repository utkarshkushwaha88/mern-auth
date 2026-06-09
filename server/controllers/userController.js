import userModel from "../models/userModel.js";
export const getUserData=async(req,res)=>{
    try {
        //this userId add in the body using middleware.
        const userId=req.user.id;

        const user=await userModel.findById(userId);
        if(!user){
            return res.json({success:false,message:'User not found'});
        }
        res.json({
            success:true,
            userData:{
                name:user.name,
                isAccountVerified:user.isAccountVerified
            }
        });
    } catch (error) {
        res.json({success:false,message:error.message});
    }
}
//using this function we have to create route userRoute.js