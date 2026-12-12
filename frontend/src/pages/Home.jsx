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
import ModeBackground from '../components/ModeBackground';

function Home() {
    const {userData}=useSelector(state=>state.user)
    const {selectedAgent}=useSelector(state=>state.message)
    const themeBackgrounds = {
        Auto: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        Chat: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        Coding: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        PPT: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        PDF: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        Vision: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)',
        Search: 'linear-gradient(135deg, #14141f 0%, #0b0b14 100%)'
    }
    const patternBackgrounds = {
        Auto: 'radial-gradient(circle at 20% 30%, rgba(255,255,255,.04) 1px, transparent 1px)',
        Chat: 'radial-gradient(ellipse at 20% 20%, rgba(168,85,247,.08) 0 2px, transparent 3px)',
        Coding: 'linear-gradient(rgba(45,212,191,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(45,212,191,.06) 1px, transparent 1px)',
        PPT: 'radial-gradient(circle, rgba(217,70,239,.09) 1px, transparent 2px)',
        PDF: 'repeating-linear-gradient(135deg, rgba(245,158,11,.045) 0 1px, transparent 1px 18px)',
        Vision: 'radial-gradient(circle at 30% 40%, rgba(190,242,100,.12), transparent 22%), radial-gradient(circle at 70% 60%, rgba(250,204,21,.08), transparent 24%)',
        Search: 'repeating-linear-gradient(0deg, rgba(16,185,129,.045) 0 1px, transparent 1px 24px)'
    }
    const dispatch=useDispatch()
    const [isSigningIn, setIsSigningIn] = useState(false)
    const [signInError, setSignInError] = useState('')
    const [guestMode, setGuestMode] = useState(() => Boolean(sessionStorage.getItem('cortex_guest_id')))
    const handleLogin = async (token) => {
        const { data } = await api.post("/api/auth/login", { token })
        dispatch(setUserdata(data))
        sessionStorage.removeItem('cortex_guest_id')
        setGuestMode(false)
    }
    const continueAsGuest = () => {
        sessionStorage.setItem('cortex_guest_id', 'guest-' + crypto.randomUUID())
        setGuestMode(true)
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
        <div key={selectedAgent} style={{ backgroundImage: themeBackgrounds[selectedAgent] || themeBackgrounds.Auto }} className='relative h-dvh min-h-0 flex text-white overflow-hidden transition-all duration-700'>
<ModeBackground mode={selectedAgent} />
<div key={`pattern-${selectedAgent}`} style={{ backgroundImage: patternBackgrounds[selectedAgent] || patternBackgrounds.Auto, backgroundSize: selectedAgent === "Coding" ? "32px 32px" : selectedAgent === "PPT" ? "24px 24px" : "auto" }} className='pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_82%)] transition-opacity duration-700' />

<SideBar/>
<ChatArea/>
{selectedAgent === "Coding" && <Artifact/>}




{!userData && !guestMode &&   <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur'>
                <div role='dialog' aria-modal='true' aria-labelledby='signin-title' className='w-[calc(100vw-2rem)] max-w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-5 sm:p-7 flex flex-col gap-5'>
                    <div className='flex flex-col gap-1'>
                        <h2 id='signin-title' className='text-[0.9444rem] font-semibold text-slate-100 tracking-tight'>Welcome to CortexAI</h2>
                        <p className='text-[0.8889rem] text-slate-500'>Please sign in to continue using the app.</p>
                    </div>

                    {signInError && <p role='alert' className='text-[0.875rem] text-red-400 break-words'>{signInError}</p>}

                    <button disabled={isSigningIn} className='w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 disabled:opacity-60 disabled:cursor-wait transition-all duration-150 cursor-pointer' onClick={googleLogin}>
                        <FcGoogle size={15} />
                        {isSigningIn ? 'Signing in…' : 'Continue With Google'}
                    </button>
                    <button onClick={continueAsGuest} className='w-full rounded-xl border border-white/10 py-[11px] text-sm text-slate-300 hover:bg-white/[0.06] transition-colors'>Continue as guest <span className='text-slate-500'>· no history</span></button>
                </div>
            </div>}
          
        </div>
    )
}

export default Home
