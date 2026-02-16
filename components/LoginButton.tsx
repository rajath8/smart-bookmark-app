"use client"

import { supabase } from "@/lib/supabase"

export default function LoginButton() {
  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    })
  }

  return (
    <div className="bg-white shadow-2xl rounded-2xl p-10 w-full max-w-md text-center space-y-6">

      <h1 className="text-3xl font-bold text-gray-800">
        Smart Bookmark Manager
      </h1>

      <p className="text-gray-500">
        Save and manage your favorite links securely.
      </p>

      <button
        onClick={handleLogin}
        className="w-full flex items-center justify-center gap-3 
                   bg-blue-600 hover:bg-blue-700 
                   transition duration-200 
                   text-white font-semibold 
                   py-3 rounded-xl shadow-md"
      >
        Sign in with Google
      </button>

    </div>
  )
}
