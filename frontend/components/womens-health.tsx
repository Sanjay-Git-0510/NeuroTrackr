import type React from "react"
import { useState } from "react"
import { CardWrapper } from "@/components/ui/card-wrapper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Flower,
  Calendar,
  Info,
  Loader2,
  Heart,
  Sparkles,
  AlertCircle,
} from "lucide-react"

export function WomensHealth() {
  const [data, setData] = useState({ startDate: "", endDate: "", symptoms: "" })
  const [insight, setInsight] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!data.startDate || !data.endDate) {
      setError("Please enter both start and end dates.")
      return
    }

    const start = new Date(data.startDate)
    const end = new Date(data.endDate)

    if (end < start) {
      setError("End date must be after start date.")
      return
    }

    setLoading(true)
    setError(null)
    setInsight(null)

    try {
      const response = await fetch(
        "http://localhost:5000/api/menstrual/analyze", // ✅ FIXED
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            startDate: data.startDate,
            endDate: data.endDate,
            symptoms: data.symptoms || undefined,
          }),
        }
      )

      const text = await response.text()
      if (!response.ok) {
        throw new Error(text)
      }

      const result = JSON.parse(text)

      if (result.success) {
        const cycleLength = Math.ceil(
          (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
        )

        const phase = extractCyclePhase(result.recommendations)
        const keyTips = extractKeyTips(result.recommendations)

        setInsight({
          cycleInfo: result.cycleInfo,
          cycleLength,
          phase,
          recommendations: result.recommendations,
          keyTips,
          timestamp: result.timestamp,
        })
      } else {
        setError("Failed to generate health report.")
      }
    } catch (err) {
      console.error("Women's health analysis error:", err)
      setError("Network error. Please ensure the backend is running.")
    } finally {
      setLoading(false)
    }
  }

  const extractCyclePhase = (text: string): string => {
    if (/menstrual|period/i.test(text)) return "Menstrual Phase"
    if (/follicular/i.test(text)) return "Follicular Phase"
    if (/ovulation/i.test(text)) return "Ovulation Phase"
    if (/luteal/i.test(text)) return "Luteal Phase"
    return "Cycle Tracking"
  }

  const extractKeyTips = (text: string): string[] => {
    const tips: string[] = []
    const matches = text.match(/(?:^\d+\.|[-•*])\s*(.+)/gm)

    if (matches) {
      matches.forEach((m) => {
        const clean = m.replace(/^[\d+\.\-•*\s]+/, "").trim()
        if (clean.length > 10 && clean.length < 250) tips.push(clean)
      })
    }

    return tips.slice(0, 4)
  }

  const getCycleStatus = (length: number) => {
    if (length >= 21 && length <= 35)
      return { status: "Normal Cycle", color: "text-green-500" }
    if (length < 21)
      return { status: "Short Cycle", color: "text-yellow-500" }
    return { status: "Long Cycle", color: "text-orange-500" }
  }

  return (
    <CardWrapper
      title="Women's Health"
      description="Track your menstrual cycle with AI-powered insights."
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* DATE INPUTS */}
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-muted-foreground">
              Cycle Start Date
            </label>
            <div className="flex items-center gap-2 rounded-lg border bg-background/40 px-3 py-2">
              <Calendar className="h-4 w-4 text-pink-500" />
              <Input
                type="date"
                className="border-none bg-transparent text-sm focus-visible:ring-0"
                value={data.startDate}
                onChange={(e) =>
                  setData({ ...data, startDate: e.target.value })
                }
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase text-muted-foreground">
              Cycle End Date
            </label>
            <div className="flex items-center gap-2 rounded-lg border bg-background/40 px-3 py-2">
              <Calendar className="h-4 w-4 text-purple-500" />
              <Input
                type="date"
                className="border-none bg-transparent text-sm focus-visible:ring-0"
                value={data.endDate}
                onChange={(e) =>
                  setData({ ...data, endDate: e.target.value })
                }
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* SYMPTOMS */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-muted-foreground">
            Symptoms / Notes (Optional)
          </label>
          <Textarea
            placeholder="e.g., cramps, fatigue, mood changes..."
            className="min-h-[70px] text-sm"
            value={data.symptoms}
            onChange={(e) =>
              setData({ ...data, symptoms: e.target.value })
            }
            disabled={loading}
          />
        </div>

        {/* BUTTON */}
        <Button
          type="submit"
          className="w-full h-10 text-sm font-semibold"
          disabled={loading || !data.startDate || !data.endDate}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating Report...
            </>
          ) : (
            "Generate Health Report"
          )}
        </Button>

        {/* ERROR */}
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* EMPTY STATE */}
        {!insight && !loading && !error && (
          <div className="h-28 flex flex-col items-center justify-center border border-dashed rounded-lg text-muted-foreground text-center">
            <Flower className="h-6 w-6 mb-2 opacity-20" />
            <p className="text-[10px]">
              Enter cycle dates to receive personalized insights
            </p>
          </div>
        )}

        {/* RESULT */}
        {insight && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">

            <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-purple-500/10 border">
              <p className="text-sm font-bold">{insight.phase}</p>
              <p className={`text-[10px] ${getCycleStatus(insight.cycleLength).color}`}>
                {getCycleStatus(insight.cycleLength).status} • {insight.cycleLength} days
              </p>
            </div>

            {insight.keyTips.length > 0 && (
              <div className="p-4 rounded-xl border space-y-2">
                <p className="text-xs font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-500" />
                  Quick Wellness Tips
                </p>
                <ul className="space-y-1 text-xs">
                  {insight.keyTips.map((tip: string, i: number) => (
                    <li key={i}>{i + 1}. {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-xs whitespace-pre-wrap border-l-2 border-pink-500 pl-3 bg-pink-500/5 rounded-r">
              {insight.recommendations}
            </div>

            <p className="text-[9px] text-muted-foreground text-right">
              Analyzed at {new Date(insight.timestamp).toLocaleTimeString()}
            </p>
          </div>
        )}
      </form>
    </CardWrapper>
  )
}
