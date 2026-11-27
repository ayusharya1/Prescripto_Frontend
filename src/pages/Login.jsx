import React, { useContext, useEffect, useState } from 'react'
import { Appcontext } from '../context/Appcontext'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
function Login() {
  const [state,setState]=useState('Sign Up')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [name,setName]=useState('')
  const {backendUrl,token,setToken}=useContext(Appcontext)
  const navigate=useNavigate()
  const onSubmit=async(e)=>{
    e.preventDefault()
    try {
      if(state==="Sign Up"){
        const {data}=await axios.post(backendUrl+ "/api/user/register",{name,email,password})
        if(data.success){
          setToken(data.token)
          localStorage.setItem("token",data.token)
          navigate("/")
        }
        else{
          toast.error(data.message)
        }
      }
      else{
        const {data}=await axios.post(backendUrl+ "/api/user/login",{email,password})
        if(data.success){
          setToken(data.token)
          localStorage.setItem("token",data.token)
          navigate("/")
        }
        else{
          toast.error(data.message)
        }
      }
    } catch (error) {
      toast.error(error.message)
    }
  }
  //jab bhi koi normal route use krke login and register ph jaaye aagr wh phele seh hie logined ya regoster ho th usseh  home page ph navigate krdo
  useEffect(()=>{
    if(token){
      navigate("/")
    }
  },[token])
  return (
    <form onSubmit={onSubmit} className='min-h-[80vh] flex items-center '>
      <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-zinc-600 text-sm shadow-lg'>
        <p className='text-2xl font-semibold'>{state==='Sign Up'? 'Create Account': 'Login'}</p>
        <p>{state==='Sign Up'? 'Please sign up to book appointment': 'Please login to book appointment'}</p>
        <div  className={`w-full ${state!='Sign Up'?'hidden':'block'} `}>
          <p>
            Full Name
          </p>
          <input className='border border-zinc-300 rounded w-full p-2 mt-1' type="text" onChange={(e)=>setName(e.target.value)} value={name}/>
        </div>
        <div className='w-full'>
          <p>
            Email
          </p>
          <input className='border border-zinc-300 rounded w-full p-2 mt-1' type="email" onChange={(e)=>setEmail(e.target.value)} value={email}/>
        </div>
        <div className='w-full'>
          <p>
            Password
          </p>
          <input className='border border-zinc-300 rounded w-full p-2 mt-1' type="password" onChange={(e)=>setPassword(e.target.value)} value={password}/>
        </div>
        <button type='submit' className='bg-primary text-white w-full py-2 rounded-md text-base'>{state==='Sign Up'? 'Create Account': 'Login'}</button>
        {state==='Sign Up'?
      <p>Already have an account? <span onClick={()=>setState('Login')} className='text-primary underline cursor-pointer'>Login here</span> </p>  : <p>Create a new account? <span onClick={()=>setState('Sign Up')} className='text-primary underline cursor-pointer'>Click here</span> </p>
      }
      </div>
    </form>
  )
}

export default Login