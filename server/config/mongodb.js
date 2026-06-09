import mongoose from "mongoose";



const connectDB = async () => {
    
    mongoose.connection.on('connected', () => console.log("Database Connected"));
    //Listens for event when connection is successful.mongoose.connect() → making a phone call. .on('connected') → saying “tell me when call is connected”.

    await mongoose.connect(`${process.env.MONGODB_URI}/mernAuth`);
};//This function connects your backend to MongoDB using Mongoose.  

export default connectDB;