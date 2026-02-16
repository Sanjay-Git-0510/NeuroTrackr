import type React from "react"
import { useState } from "react"
import { CardWrapper } from "@/components/ui/card-wrapper"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Brain, Activity, AlertCircle, Lightbulb, Loader2, Send } from "lucide-react"
import { cn } from "@/lib/utils"

export function StressTracker() {
  const [input, setInput] = useState("")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!input.trim()) {
      setError("Please tell me how you're feeling.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch(
        "http://localhost:5000/api/stress/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ message: input }),
        }
      )

      const text = await response.text()

      if (!response.ok) {
        throw new Error(text)
      }

      const data = JSON.parse(text)

      if (data.success) {
        const analysis = data.analysis
        const stressLevel = extractStressLevel(analysis)
        const activities = extractActivities(analysis)

        setResult({
          input: data.input,
          analysis,
          stressLevel,
          activities,
          timestamp: data.timestamp,
        })

        setInput("")
      } else {
        setError("Unable to analyze stress right now.")
      }
    } catch (err) {
      console.error("Stress analysis error:", err)
      setError("Network error. Please ensure the backend is running.")
    } finally {
      setLoading(false)
    }
  }

  const extractStressLevel = (text: string): { level: string; percentage: number } => {
    if (/severe/i.test(text)) return { level: "Severe", percentage: 90 }
    if (/high/i.test(text)) return { level: "High", percentage: 70 }
    if (/moderate/i.test(text)) return { level: "Moderate", percentage: 50 }
    if (/low/i.test(text)) return { level: "Low", percentage: 25 }
    return { level: "Unknown", percentage: 0 }
  }

  const extractActivities = (text: string): string[] => {
    const activities: string[] = []
    const matches = text.match(/(?:^\d+\.|[-•*])\s*(.+)/gm)

    if (matches) {
      matches.forEach((m) => {
        const clean = m.replace(/^[\d+\.\-•*\s]+/, "").trim()
        if (clean.length > 10) {
          activities.push(clean)
        }
      })
    }

    return activities.slice(0, 6)
  }

  const getStressColor = (percentage: number) => {
    if (percentage >= 80) return "bg-red-500"
    if (percentage >= 60) return "bg-orange-500"
    if (percentage >= 40) return "bg-yellow-500"
    return "bg-green-500"
  }

  const getStressTextColor = (percentage: number) => {
    if (percentage >= 80) return "text-red-500"
    if (percentage >= 60) return "text-orange-500"
    if (percentage >= 40) return "text-yellow-500"
    return "text-green-500"
  }

  return (
    <CardWrapper
      title="Stress Tracker"
      description="Talk freely. I’ll help you understand your emotional state."
    >
      <div className="space-y-4">

        {/* AI INTRO CHAT */}
        {!result && !loading && !error && (
          <div className="space-y-3 text-xs text-muted-foreground bg-background/30 p-4 rounded-xl border">
            <div className="flex gap-2 items-start">
              <Brain className="h-4 w-4 mt-0.5 text-primary" />
              <p>Hi 👋 I’m your AI stress companion.</p>
            </div>
            <div className="flex gap-2 items-start">
              <Brain className="h-4 w-4 mt-0.5 text-primary" />
              <p>You can share anything that’s on your mind.</p>
            </div>
            <div className="flex gap-2 items-start">
              <Brain className="h-4 w-4 mt-0.5 text-primary" />
              <p>I’ll analyze your stress level and suggest helpful activities.</p>
            </div>
          </div>
        )}

        {/* INPUT FORM */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            placeholder="Start typing here... (e.g., I'm feeling overwhelmed today)"
            className="min-h-[100px] resize-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />

          <Button
            type="submit"
            className="w-full flex gap-2"
            disabled={loading || !input.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send
              </>
            )}
          </Button>
        </form>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">

            {/* Stress Level */}
            <div className="p-4 rounded-xl border">
              <div className="flex justify-between text-xs font-semibold">
                <span>Stress Level</span>
                <span className={cn(getStressTextColor(result.stressLevel.percentage))}>
                  {result.stressLevel.level}
                </span>
              </div>
              <div className="h-2 bg-secondary rounded-full mt-2">
                <div
                  className={cn("h-full", getStressColor(result.stressLevel.percentage))}
                  style={{ width: `${result.stressLevel.percentage}%` }}
                />
              </div>
            </div>

            {/* Activities */}
            {result.activities.length > 0 && (
              <div className="p-4 rounded-xl border space-y-2">
                <p className="text-xs font-semibold flex gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  Recommended Activities
                </p>
                <ul className="text-xs space-y-1">
                  {result.activities.map((a: string, i: number) => (
                    <li key={i}>{i + 1}. {a}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Full Analysis */}
            <div className="text-xs whitespace-pre-wrap border-l-2 pl-3">
              {result.analysis}
            </div>
          </div>
        )}
      </div>
    </CardWrapper>
  )
}
