import { signInWithPopup } from 'firebase/auth'
import React, { useState } from 'react'
import { auth, googleProvider } from '../../utils/firebase'
import api from '../../utils/axios'
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redux/userSlice';
import SideBar from '../components/SideBar';
import ChatArea from '../components/ChatArea';
import Artifact from '../components/Artifact';

function Home() {
    const {userData}=useSelector(state=>state.user)
    const dispatch=useDispatch()
    const [isSigningIn, setIsSigningIn] = useState(false)
    const [signInError, setSignInError] = useState('')
    const handleLogin = async (token) => {
        const { data } = await api.post("/api/auth/login", { token })
        dispatch(setUserdata(data))
    }


    const googleLogin = async () => {
        if (isSigningIn) return
        setIsSigningIn(true)
        setSignInError('')
        try {
            const result = await signInWithPopup(auth, googleProvider)
            const token = await result.user.getIdToken()
            await handleLogin(token)
        } catch (error) {
            console.error('Sign-in failed:', error)
            if (error.code === 'auth/popup-closed-by-user') {
                setSignInError('Google sign-in was closed before it finished. Try again and complete the sign-in in the popup.')
                return
            }
            if (error.code === 'auth/cancelled-popup-request') {
                return
            }
            if (error.code === 'auth/network-request-failed') {
                setSignInError("Chrome couldn't reach Google's sign-in service. Check your internet connection, then try again in an Incognito window with extensions turned off.")
                return
            }
            setSignInError(error.response?.data?.message || error.message || 'Sign-in failed. Please try again.')
        } finally {
            setIsSigningIn(false)
        }
    }
    return (
        <div className='h-dvh min-h-0 flex bg-[#0d0f14] text-white overflow-hidden'>

<SideBar/>
<ChatArea/>
<Artifact/>




{!userData &&   <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur'>
                <div role='dialog' aria-modal='true' aria-labelledby='signin-title' className='w-[calc(100vw-2rem)] max-w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-5 sm:p-7 flex flex-col gap-5'>
                    <div className='flex flex-col gap-1'>
                        <h2 id='signin-title' className='text-[17px] font-semibold text-slate-100 tracking-tight'>Welcome to CortexAI</h2>
                        <p className='text-[16px] text-slate-500'>Please sign in to continue using the app.</p>
                    </div>

                    {signInError && <p role='alert' className='text-[15px] text-red-400 break-words'>{signInError}</p>}

                    <button disabled={isSigningIn} className='w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 disabled:opacity-60 disabled:cursor-wait transition-all duration-150 cursor-pointer' onClick={googleLogin}>
                        <FcGoogle size={15} />
                        {isSigningIn ? 'Signing in…' : 'Continue With Google'}
                    </button>
                </div>
            </div>}
          
        </div>
    )
}

export default Home
