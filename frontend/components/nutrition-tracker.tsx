import type React from "react"
import { useState } from "react"
import { CardWrapper } from "@/components/ui/card-wrapper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Utensils, Flame, Loader2, AlertCircle } from "lucide-react"

export function NutritionTracker() {
  const [meals, setMeals] = useState({
    breakfast: "",
    lunch: "",
    dinner: "",
  })
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!meals.breakfast || !meals.lunch || !meals.dinner) {
      setError("Please enter breakfast, lunch, and dinner.")
      return
    }

    setLoading(true)
    setError(null)
    setAnalysis(null)

    try {
      const response = await fetch(
        "http://localhost:5000/api/nutrition/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            breakfast: meals.breakfast,
            lunch: meals.lunch,
            dinner: meals.dinner,
          }),
        }
      )

      const text = await response.text()
      console.log('API Response:', text)

      if (!response.ok) {
        let errorData
        try {
          errorData = JSON.parse(text)
        } catch {
          errorData = { error: text }
        }

        // Handle specific error codes from backend
        if (response.status === 402 || errorData.code === 'INSUFFICIENT_CREDITS') {
          setError('⚠️ Service temporarily unavailable due to low API credits. Please try again later.')
        } else if (response.status === 503 || errorData.code === 'SERVICE_UNAVAILABLE') {
          setError('🔄 AI service temporarily unavailable. Please try again in a moment.')
        } else if (response.status === 400) {
          setError(errorData.error || 'Please provide all meals.')
        } else {
          setError(errorData.error || 'Failed to analyze nutrition. Please try again.')
        }
        return
      }

      const data = JSON.parse(text)

      if (data.success) {
        setAnalysis({
          meals: data.meals,
          analysis: data.analysis,
          timestamp: data.timestamp,
        })
      } else {
        setError(data.error || "Failed to analyze nutrition.")
      }
    } catch (err) {
      console.error("Nutrition analysis error:", err)
      setError("❌ Network error. Please ensure the backend is running on port 5000.")
    } finally {
      setLoading(false)
    }
  }

  // Extract calories from AI response
  const extractCalories = (text: string) => {
    const match = text.match(/(\d+[\d,]*)\s*(?:calories|kcal|cal)/i)
    return match ? match[1] : "N/A"
  }

  // Extract macros
  const extractMacros = (text: string) => {
    const protein = text.match(/protein[:\s]*(\d+)/i)
    const carbs = text.match(/carb[s]?[:\s]*(\d+)/i)
    const fats = text.match(/fat[s]?[:\s]*(\d+)/i)

    if (protein || carbs || fats) {
      return `${protein?.[1] || "?"}g P, ${carbs?.[1] || "?"}g C, ${fats?.[1] || "?"}g F`
    }
    return null
  }

  return (
    <CardWrapper
      title="Nutrition"
      description="Track your daily meals and get AI-powered nutrition analysis"
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* INPUTS */}
        {["Breakfast", "Lunch", "Dinner"].map((meal) => (
          <div key={meal} className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              {meal}
            </label>
            <Input
              placeholder="e.g., Rice, dal, vegetables"
              className="h-9 text-[11px]"
              value={meals[meal.toLowerCase() as keyof typeof meals]}
              onChange={(e) =>
                setMeals({
                  ...meals,
                  [meal.toLowerCase()]: e.target.value,
                })
              }
              disabled={loading}
            />
          </div>
        ))}

        {/* BUTTON */}
        <Button
          type="submit"
          className="w-full h-10 text-xs font-semibold"
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-3 w-3 animate-spin" />
              Analyzing Nutrition...
            </span>
          ) : (
            "Analyze Nutrition"
          )}
        </Button>

        {/* ERROR */}
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* EMPTY STATE */}
        {!analysis && !loading && !error && (
          <div className="h-24 flex flex-col items-center justify-center border border-dashed rounded-lg text-muted-foreground">
            <Utensils className="h-6 w-6 opacity-20 mb-1" />
            <p className="text-[10px]">
              Enter your meals to get nutrition analysis
            </p>
          </div>
        )}

        {/* RESULT */}
        {analysis && (
          <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10">

            {/* MEALS */}
            <div className="space-y-2 border-b pb-3">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                Your Meals
              </p>
              <p className="text-[11px]">
                <span className="font-semibold text-orange-400">Breakfast:</span>{" "}
                {analysis.meals.breakfast}
              </p>
              <p className="text-[11px]">
                <span className="font-semibold text-green-400">Lunch:</span>{" "}
                {analysis.meals.lunch}
              </p>
              <p className="text-[11px]">
                <span className="font-semibold text-blue-400">Dinner:</span>{" "}
                {analysis.meals.dinner}
              </p>
            </div>

            {/* CALORIES */}
            {extractCalories(analysis.analysis) !== "N/A" && (
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-400" />
                <span className="text-sm font-bold">
                  ~{extractCalories(analysis.analysis)}
                  <span className="text-[10px] text-muted-foreground"> kcal</span>
                </span>
              </div>
            )}

            {/* MACROS */}
            {extractMacros(analysis.analysis) && (
              <p className="text-[10px] text-muted-foreground font-medium">
                {extractMacros(analysis.analysis)}
              </p>
            )}

            {/* AI ANALYSIS */}
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase text-muted-foreground">
                AI Analysis & Recommendations
              </p>
              <div className="text-[11px] whitespace-pre-wrap border-l-2 border-primary pl-3 bg-primary/5 rounded-r max-h-[300px] overflow-y-auto">
                {analysis.analysis}
              </div>
            </div>

            {/* TIME */}
            <p className="text-[9px] text-muted-foreground/60 text-right">
              Analyzed at {new Date(analysis.timestamp).toLocaleTimeString()}
            </p>
          </div>
        )}
      </form>
    </CardWrapper>
  )
}