"use client"

import { useState } from "react"
import { CardWrapper } from "@/components/ui/card-wrapper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Scale, Ruler, Activity, TrendingUp, AlertCircle } from "lucide-react"


export function BodyComposition() {
  const [data, setData] = useState<any>({ height: "", weight: "", age: "", lifestyle: "moderately_active" })
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // BMI Calculation Function
  const calculateBMI = (heightCm: number, weightKg: number) => {
    const heightM = heightCm / 100
    const bmi = weightKg / (heightM * heightM)
    return bmi
  }

  // Get BMI Category
  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: "Underweight", color: "text-blue-500", bgColor: "bg-blue-500/10", borderColor: "border-blue-500/30" }
    if (bmi < 25) return { category: "Healthy Weight", color: "text-green-500", bgColor: "bg-green-500/10", borderColor: "border-green-500/30" }
    if (bmi < 30) return { category: "Overweight", color: "text-yellow-500", bgColor: "bg-yellow-500/10", borderColor: "border-yellow-500/30" }
    return { category: "Obese", color: "text-red-500", bgColor: "bg-red-500/10", borderColor: "border-red-500/30" }
  }

  // Get Health Recommendations
  const getHealthRecommendations = (bmi: number) => {
    if (bmi < 18.5) {
      return "Consider increasing caloric intake with nutrient-dense foods. Consult with a healthcare provider."
    }
    if (bmi < 25) {
      return "You're in a healthy weight range! Maintain your current lifestyle with balanced nutrition and regular exercise."
    }
    if (bmi < 30) {
      return "Consider moderate caloric reduction and increase physical activity to 150 minutes per week."
    }
    return "Consult with a healthcare provider for a personalized weight management plan."
  }

  const handleCalculate = async () => {
    if (!data.height || !data.weight || !data.age) {
      setError("Please enter height, weight, and age")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const height = parseInt(data.height)
      const weight = parseFloat(data.weight)
      const bmi = calculateBMI(height, weight)
      const bmiInfo = getBMICategory(bmi)
      const recommendations = getHealthRecommendations(bmi)

      let bodyScore = Math.round((25 - Math.abs(bmi - 22)) * 4)
      if (bodyScore < 0) bodyScore = 0
      if (bodyScore > 100) bodyScore = 100

      setStats({
        bmi: bmi.toFixed(1),
        category: bmiInfo.category,
        color: bmiInfo.color,
        bgColor: bmiInfo.bgColor,
        borderColor: bmiInfo.borderColor,
        score: bodyScore,
        recommendations: recommendations,
        height: height,
        weight: weight,
      })
    } catch (err) {
      setError("Error calculating BMI. Please check your inputs.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <CardWrapper title="Body Composition" description="Calculate BMI and health metrics.">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
              <Ruler className="h-3 w-3" />
              Height (cm)
            </label>
            <div className="relative">
              <Input
                type="number"
                className="h-9 pr-8 bg-background/40 text-sm"
                value={data.height}
                onChange={(e) => setData({ ...data, height: e.target.value })}
                placeholder="175"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
              <Scale className="h-3 w-3" />
              Weight (kg)
            </label>
            <div className="relative">
              <Input
                type="number"
                step="0.1"
                className="h-9 pr-8 bg-background/40 text-sm"
                value={data.weight}
                onChange={(e) => setData({ ...data, weight: e.target.value })}
                placeholder="70"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] uppercase font-bold text-muted-foreground">Age</label>
          <Input
            type="number"
            className="h-9 bg-background/40 text-sm"
            value={data.age}
            onChange={(e) => setData({ ...data, age: e.target.value })}
            placeholder="30"
          />
        </div>

        <Button
          className="w-full h-10 text-xs font-semibold"
          variant="default"
          onClick={handleCalculate}
          disabled={loading || !data.height || !data.weight || !data.age}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Activity className="h-3 w-3 animate-spin" />
              Calculating...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <TrendingUp className="h-3 w-3" />
              Calculate BMI & Metrics
            </span>
          )}
        </Button>

        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-start gap-2">
            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!stats && !loading && !error && (
          <div className="h-24 flex flex-col items-center justify-center border border-dashed border-border rounded-xl bg-background/20">
            <Scale className="h-7 w-7 mb-2 opacity-20" />
            <p className="text-[10px] text-muted-foreground font-medium">Enter data to calculate BMI</p>
          </div>
        )}

        {stats && (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
            {/* BMI Display */}
            <div className={`p-5 rounded-xl ${stats.bgColor} border ${stats.borderColor}`}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">Your BMI</p>
                  <p className="text-4xl font-black leading-none">{stats.bmi}</p>
                </div>
                <div className={`text-right ${stats.color}`}>
                  <TrendingUp className="h-6 w-6 mb-1 ml-auto" />
                  <p className="text-xs font-bold uppercase">{stats.category}</p>
                </div>
              </div>
              
              <div className="pt-3 border-t border-border/30 grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-[9px] text-muted-foreground uppercase">Height</p>
                  <p className="text-sm font-bold">{stats.height} cm</p>
                </div>
                <div>
                  <p className="text-[9px] text-muted-foreground uppercase">Weight</p>
                  <p className="text-sm font-bold">{stats.weight} kg</p>
                </div>
              </div>
            </div>

            {/* Health Score */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase mb-1">Health Score</p>
                  <p className="text-3xl font-black text-primary">{stats.score}</p>
                </div>
                <div className="h-16 w-16 rounded-full border-4 border-primary/30 flex items-center justify-center">
                  <Activity className="h-7 w-7 text-primary" />
                </div>
              </div>
              <p className="text-[9px] text-muted-foreground mt-2">Composite body health metric</p>
            </div>

            {/* Recommendations */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-background/80 to-background/40 border border-border space-y-2">
              <p className="text-xs font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Health Recommendations
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {stats.recommendations}
              </p>
            </div>
          </div>
        )}
      </div>
    </CardWrapper>
  )
}