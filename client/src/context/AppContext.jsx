// Why we create a context folder ?  

// In React, the context folder is used to store global state using the React Context API.

// 👉 It helps you share data across components without passing props manually (no “prop drilling”).

import axios from "axios";
import {createContext, useEffect, useState} from "react";
import { toast } from "react-toastify";

export const AppContent = createContext();


export const AppContextProvider = ({ children}) => {
axios.defaults.withCredentials=true;
const backendUrl=import.meta.env.VITE_BACKEND_URL;
const [isLoggedin,setIsLoggedin]=useState(false);
const [userData,setUserData]=useState(null);

const getAuthState=async () => {
    try {
        const {data}=await axios.get(backendUrl + '/api/auth/is-auth')
        if(data.success){
            setIsLoggedin(true);
            getUserData();
        }
    } catch (error) {
        toast.error(error.message);
    }
}

const getUserData=async () => {
    try {
        const {data}=await axios.get(backendUrl + '/api/user/data')
        data.success ? setUserData(data.userData) : toast.error(data.message)
    } catch (error) {
        toast.error(error.message)
    }
}
//whenever we load webpage it will check for auth status and it will get the user detail
useEffect(
    ()=>{
        getAuthState();
    },[])
const value={
    backendUrl,
    isLoggedin,setIsLoggedin,
    userData,setUserData,
    getUserData
}
// You are providing all this data globally.
return (
    <AppContent.Provider value={value}>
        {children}
    </AppContent.Provider>
)

}
