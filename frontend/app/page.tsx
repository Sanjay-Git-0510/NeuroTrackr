"use client"

import { useState } from "react"
import { StressTracker } from "@/components/stress-tracker"
import { SleepTracker } from "@/components/sleep-tracker"
import { NutritionTracker } from "@/components/nutrition-tracker"
import { WomensHealth } from "@/components/womens-health"
import { BodyComposition } from "@/components/body-composition"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CardWrapper } from "@/components/ui/card-wrapper"
import { Shield, Lock, Fingerprint, Activity, Bell, User, Sparkles,LogOut} from "lucide-react"


export default function NeuroTrackrDashboard() {
  const [view, setView] = useState("login") // login, forgot, dashboard
  const [hasLoggedIn, setHasLoggedIn] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginLoading, setLoginLoading] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [registerEmail, setRegisterEmail] = useState("")
  const [registerPassword, setRegisterPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  if (!username || !password) {
    setLoginError("Please enter username and password")
    return
  }

  setLoginLoading(true)
  setLoginError(null)

  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: String(username),
        password: String(password),
      }),
    })
    
    const data = await response.json()
    
    // Check if the request failed
    if (!response.ok) {
      setLoginError(data.message || "Invalid username or password")
      setLoginLoading(false)
      return
    }

    // Login successful
    setHasLoggedIn(true)
    setView("dashboard")
  } catch (err) {
    setLoginError("Network error. Please check your connection.")
    console.error("Login error:", err)
  } finally {
    setLoginLoading(false)
  }
}


const [registerName, setRegisterName] = useState("")
const [registerError, setRegisterError] = useState<string | null>(null)
const [registerLoading, setRegisterLoading] = useState(false)

const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();

  
  // Validation
  if (!registerName || !registerEmail || !registerPassword) {
    setRegisterError("Please fill in all fields")
    return
  }
  
  if (registerPassword !== confirmPassword) {
    setRegisterError("Passwords do not match")
    return
  }
  
  if (registerPassword.length < 6) {
    setRegisterError("Password must be at least 6 characters")
    return
  }
  
  setRegisterLoading(true)
  setRegisterError(null)
  
  try {
    const response = await fetch("http://localhost:5000/api/auth/register", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: String(registerName),
        email: String(registerEmail),
        password: String(registerPassword),
      }),
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      setRegisterError(data.message || "Registration failed")
      setRegisterLoading(false)
      return
    }
    
    // Registration successful - redirect to login
    setRegisterError(null)
    setRegisterName("")
    setRegisterEmail("")
    setRegisterPassword("")
    setConfirmPassword("")
    setView("login")
    // Optional: Show success message in login view
    
  } catch (err) {
    setRegisterError("Network error. Please check your connection.")
    console.error("Registration error:", err)
  } finally {
    setRegisterLoading(false)
  }
}


  if (view === "login") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full space-y-8 animate-in fade-in duration-700">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.3)]">
              <Fingerprint className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter mt-4">
              NEURO<span className="text-primary">TRACKR</span>
            </h1>
            <p className="text-muted-foreground text-sm">Privacy-first, AI-native cognitive health.</p>
          </div>

          <CardWrapper title="System Access" description="Secure your biometric dashboard.">
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                  {loginError}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-muted-foreground">Neuro-Identity</label>
                <Input 
                  type="text" 
                  placeholder="Email" 
                  className="bg-background/50 h-10 border-border"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loginLoading}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Access Code</label>
                  {/* <button
                    type="button"
                    onClick={() => setView("forgot")}
                    className="text-[10px] font-bold text-primary hover:underline"
                  >
                    Forgot?
                  </button> */}
                </div>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  className="bg-background/50 h-10 border-border"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loginLoading}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 font-black text-sm tracking-widest uppercase mt-2"
                disabled={loginLoading}
              >
                {loginLoading ? "Initializing..." : "Initialize Session"}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground mb-2">
                New to NeuroTrackr?
              </p>
              <Button
                type="button"
                variant="outline"
                className="w-full h-10 font-bold text-xs tracking-widest uppercase"
                onClick={() => setView("register")}
              >
                Create Account
              </Button>
            </div>
          </CardWrapper>

          <div className="flex justify-center gap-6 opacity-30 grayscale pointer-events-none">
            <Shield className="h-5 w-5" />
            <Lock className="h-5 w-5" />
            <Activity className="h-5 w-5" />
          </div>
        </div>
      </main>
    )
  }

// Add register view check here
if (view === "register") {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8 animate-in fade-in duration-700">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(var(--primary),0.3)]">
            <Fingerprint className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter mt-4">
            NEURO<span className="text-primary">TRACKR</span>
          </h1>
          <p className="text-muted-foreground text-sm">Create your privacy-first account.</p>
        </div>
      <CardWrapper title="New Account" description="Secure your biometric dashboard.">
  <form onSubmit={handleRegister} className="space-y-4">
    {registerError && (
      <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs">
        {registerError}
      </div>
    )}
    
    <div className="space-y-2">
      <label className="text-[10px] uppercase font-bold text-muted-foreground">Full Name</label>
      <Input 
        type="text" 
        placeholder="John Doe" 
        className="bg-background/50 h-10 border-border"
        value={registerName}
        onChange={(e) => setRegisterName(e.target.value)}
        disabled={registerLoading}
      />
    </div>
    
    <div className="space-y-2">
      <label className="text-[10px] uppercase font-bold text-muted-foreground">Email</label>
      <Input 
        type="email" 
        placeholder="user@example.com" 
        className="bg-background/50 h-10 border-border"
        value={registerEmail}
        onChange={(e) => setRegisterEmail(e.target.value)}
        disabled={registerLoading}
      />
    </div>
    <div className="space-y-2">
      <label className="text-[10px] uppercase font-bold text-muted-foreground">Access Code</label>
      <Input 
        type="password" 
        placeholder="••••••••" 
        className="bg-background/50 h-10 border-border"
        value={registerPassword}
        onChange={(e) => setRegisterPassword(e.target.value)}
        disabled={registerLoading}
      />
    </div>
    <div className="space-y-2">
      <label className="text-[10px] uppercase font-bold text-muted-foreground">Confirm Access Code</label>
      <Input 
        type="password" 
        placeholder="••••••••" 
        className="bg-background/50 h-10 border-border"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        disabled={registerLoading}
      />
    </div>
    <Button 
      type="submit" 
      className="w-full h-12 font-black text-sm tracking-widest uppercase mt-2"
      disabled={registerLoading}
    >
      {registerLoading ? "Creating Account..." : "Create Account"}
    </Button>
  </form>
  <div className="mt-4 text-center">
    <Button
      type="button"
      variant="ghost"
      className="w-full h-10 font-bold text-xs tracking-widest uppercase"
      onClick={() => setView("login")}
    >
      Back to Login
    </Button>
  </div>
</CardWrapper>
        
      </div>
    </main>
  )
}

// Rest of your dashboard code...




  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Fingerprint className="h-5 w-5 text-white" />
          </div>
          <span className="font-black tracking-tighter">
            NEURO<span className="text-primary">TRACKR</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#"
            className="text-xs font-bold uppercase tracking-widest text-primary border-b-2 border-primary pb-5 mt-5"
          >
            Intelligence
          </a>
          <a
            href="#"
            className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            {/* Biometrics */}
          </a>
          <a
            href="#"
            className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
          >
            {/* Privacy */}
          </a>
        </nav>

        <div className="flex items-center gap-4">
          {/* <Button variant="ghost" size="icon" className="relative h-9 w-9"> */}
            {/* <Bell className="h-4 w-4" /> */}
            
            <Button 
  variant="ghost" 
  size="icon" 
  className="h-9 w-9"
  onClick={() => {
    setHasLoggedIn(false);
    setView("login");
    setUsername("");
    setPassword("");
  }}
>
  <LogOut className="h-4 w-4" />
</Button>
          {/* </Button> */}
      
            {/* <User className="h-4 w-4 text-muted-foreground" /> */}
        
        </div>
      </header>

      {/* Dashboard Grid */}
      <main className="max-w-[1400px] mx-auto p-6 lg:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <h2 className="text-4xl font-black tracking-tight">
              System <span className="text-primary/80">Active</span>
            </h2>
            <p className="text-muted-foreground text-sm max-w-md">
              Welcome back, User-702. Your privacy-first biometric analysis is ready for manual synchronization.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-secondary/30 p-2 rounded-xl border border-border">
            <div className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Encrypted</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <StressTracker />
          <SleepTracker />
          <NutritionTracker />
          <WomensHealth />
          <BodyComposition />
        </div>

        {/* AI Correlation Section (Static Preview) */}
        <div className="mt-12 glass rounded-3xl p-8 overflow-hidden relative group">
          <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-[10px] font-black uppercase tracking-tighter text-primary">
                <Sparkles className="h-3 w-3" />
                Neuro-Core AI Engine
              </div>
              <h3 className="text-3xl font-black leading-tight">
                Privacy-First Insights. <br />
                Zero Cloud Retention.
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Unlike traditional health apps, NeuroTrackr processes all AI correlations directly on your device. Your
                stress levels, cycle data, and nutrition patterns never leave your neuro-encrypted storage.
              </p>
            </div>
            <div className="flex gap-4">
              <div className="h-24 w-24 rounded-2xl glass flex flex-col items-center justify-center gap-2 transform group-hover:-translate-y-2 transition-transform duration-500">
                <Shield className="h-6 w-6 text-primary" />
                <span className="text-[9px] font-bold uppercase">Shield</span>
              </div>
              <div className="h-24 w-24 rounded-2xl glass flex flex-col items-center justify-center gap-2 transform group-hover:-translate-y-4 transition-transform duration-700 delay-100">
                <Activity className="h-6 w-6 text-accent" />
                <span className="text-[9px] font-bold uppercase">Flow</span>
              </div>
              <div className="h-24 w-24 rounded-2xl glass flex flex-col items-center justify-center gap-2 transform group-hover:-translate-y-2 transition-transform duration-500 delay-200">
                <Lock className="h-6 w-6 text-muted-foreground" />
                <span className="text-[9px] font-bold uppercase">Vault</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-10 border-t border-border/20 mt-20 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50">
          NeuroTrackr v1.0.4 • Local Inference Only • No External API Dependencies
        </p>
      </footer>
    </div>
  )
}