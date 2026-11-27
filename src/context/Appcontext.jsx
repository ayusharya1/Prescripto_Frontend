import { createContext } from "react";
import axios from "axios"
import { useState } from "react";
import { useEffect } from "react";
import { toast } from "react-toastify";
export const Appcontext=createContext() 
const AppcontextProvider=(props)=>{
     
const currencySymbol='₹'
const backendUrl=import.meta.env.VITE_BACKEND_URL || "https://prescripto-7t3n.onrender.com"
const [doctors,setDoctors]=useState([])
const [token,setToken]=useState(localStorage.getItem("token")?localStorage.getItem("token"):"")
const [userData,setUserData]=useState(false)
const getDoctorsData=async()=>{
    try {
        const {data}=await axios.get(backendUrl+'/api/doctor/list')
        if(data.success){
            setDoctors(data.doctors)
        }
        else{
            toast.error(data.message)
        }
    } catch (error) {
        console.log(error);
        toast.error(error.message)
    }
}
useEffect(()=>{
    getDoctorsData()
},[])

const getUserData=async()=>{
    try {
     const {data}=await axios.get(backendUrl+"/api/user/get-profile",{headers:{token:token}})
     if(data.success){
        setUserData(data.userData)
     }
     else{
            toast.error(data.message)
        }
    } catch (error) {
        console.log(error);
        toast.error(error.message)
    }
}
useEffect(()=>{
    if(token){
getUserData()
    }
    else{
        setUserData(false)
    }
    
},[token])

    const value={
        doctors,currencySymbol,token,backendUrl,setToken,userData,setUserData,getUserData,getDoctorsData
    }
    return (
        <Appcontext.Provider value={value}>
            {props.children}
        </Appcontext.Provider>

    )
}
export default AppcontextProvider