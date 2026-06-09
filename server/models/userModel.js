    import jwt from "jsonwebtoken";

    const { verify } = jwt;
    import mongoose from "mongoose";

    const userSchema=new mongoose.Schema({
        name:{type: String,required:true},
        email:{type: String,required:true,unique:true},
        password:{type:String,required:true,unique:true},
        verifyOtp:{type:String,default:''},
        verifyOtpExpireAt:{type:Number,default:0},
        isAccountVerified:{type:Boolean,default:false},
        resetOtp:{type:String,default:''},
        resetOtpExpireAt:{type:Number,default:0}
    })
    const userModel =mongoose.models.user || mongoose.model('user',userSchema);//If the model already exists, use it. Otherwise, create a new one.

    //mongoose.models.user->Mongoose stores all created models in:


    //Schema = Structure (Blueprint)A schema defines how your data should look in MongoDB.
    //Model = Tool to use that structureA model is created using the schema and is used to interact with the database. It is like a machine built from the blueprint.

    export default userModel;