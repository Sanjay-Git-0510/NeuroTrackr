'use client';

import type React from 'react';
import { useState } from 'react';
import { CardWrapper } from '@/components/ui/card-wrapper';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Moon,
  Sun,
  AlertCircle,
  Lightbulb,
  Activity,
  Cloud,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function SleepTracker() {
  const [sleepTime, setSleepTime] = useState('');
  const [wakeTime, setWakeTime] = useState('');
  const [sleepPeriod, setSleepPeriod] = useState<'AM' | 'PM'>('PM');
  const [wakePeriod, setWakePeriod] = useState<'AM' | 'PM'>('AM');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const convertTo12Hour = (time24: string, period: 'AM' | 'PM') => {
    let [hours, minutes] = time24.split(':').map(Number);
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${hours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sleepTime || !wakeTime) {
      setError('Please enter both sleep and wake times');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formattedSleepTime = convertTo12Hour(sleepTime, sleepPeriod);
      const formattedWakeTime = convertTo12Hour(wakeTime, wakePeriod);

      const response = await fetch(
        'http://localhost:5000/api/sleep/analyze',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sleepTime: formattedSleepTime,
            wakeTime: formattedWakeTime,
          }),
        }
      );

      const text = await response.text();

      if (!response.ok) {
        throw new Error(text || 'Sleep analysis failed');
      }

      const data = JSON.parse(text);

      if (data.success) {
        const analysis = data.analysis;
        const sleepQuality = extractSleepQuality(analysis);
        const recommendations = extractRecommendations(analysis);

        setResult({
          sleepSchedule: data.sleepSchedule,
          analysis,
          sleepQuality,
          recommendations,
          timestamp: data.timestamp,
        });
      } else {
        setError('Unable to analyze sleep right now.');
      }
    } catch (err: any) {
      console.error('Sleep analysis error:', err);
      setError('Network error. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const extractSleepQuality = (text: string): { quality: string; percentage: number } => {
    if (/excellent/i.test(text)) return { quality: 'Excellent', percentage: 90 };
    if (/good/i.test(text)) return { quality: 'Good', percentage: 70 };
    if (/fair/i.test(text)) return { quality: 'Fair', percentage: 50 };
    if (/poor/i.test(text)) return { quality: 'Poor', percentage: 25 };
    return { quality: 'Unknown', percentage: 0 };
  };

  const extractRecommendations = (text: string): string[] => {
    const recommendations: string[] = [];
    const matches = text.match(/(?:^\d+\.|[-•*])\s*(.+)/gm);

    if (matches) {
      matches.forEach((m) => {
        const clean = m.replace(/^[\d+\.\-•*\s]+/, '').trim();
        if (clean.length > 10) {
          recommendations.push(clean);
        }
      });
    }

    return recommendations.slice(0, 6);
  };

  const getSleepColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getSleepTextColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-500';
    if (percentage >= 60) return 'text-blue-500';
    if (percentage >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <CardWrapper
      title="Sleep Tracker"
      description="Analyze your sleep cycles with AI insights."
    >
      <div className="space-y-4">
        
        {/* AI INTRO CHAT */}
        {!result && !loading && !error && (
          <div className="space-y-3 text-xs text-muted-foreground bg-background/30 p-4 rounded-xl border">
            <div className="flex gap-2 items-start">
              <Moon className="h-4 w-4 mt-0.5 text-primary" />
              <p>Hi 👋 I'm your AI sleep health assistant.</p>
            </div>
            <div className="flex gap-2 items-start">
              <Moon className="h-4 w-4 mt-0.5 text-primary" />
              <p>Share your sleep and wake times to get personalized insights.</p>
            </div>
            <div className="flex gap-2 items-start">
              <Moon className="h-4 w-4 mt-0.5 text-primary" />
              <p>I'll analyze your sleep quality and suggest improvements.</p>
            </div>
          </div>
        )}

        {/* INPUT FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase flex items-center gap-1 text-muted-foreground">
              <Moon className="h-3 w-3" />
              Sleep Time
            </label>
            <div className="flex gap-3">
              <Input 
                type="time" 
                value={sleepTime} 
                onChange={(e) => setSleepTime(e.target.value)}
                disabled={loading}
              />
              <select
                value={sleepPeriod}
                onChange={(e) => setSleepPeriod(e.target.value as 'AM' | 'PM')}
                className="h-10 px-3 rounded-md border"
                disabled={loading}
              >
                <option>AM</option>
                <option>PM</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase flex items-center gap-1 text-muted-foreground">
              <Sun className="h-3 w-3" />
              Wake Time
            </label>
            <div className="flex gap-3">
              <Input 
                type="time" 
                value={wakeTime} 
                onChange={(e) => setWakeTime(e.target.value)}
                disabled={loading}
              />
              <select
                value={wakePeriod}
                onChange={(e) => setWakePeriod(e.target.value as 'AM' | 'PM')}
                className="h-10 px-3 rounded-md border"
                disabled={loading}
              >
                <option>AM</option>
                <option>PM</option>
              </select>
            </div>
          </div>

          <Button 
            className="w-full flex gap-2" 
            disabled={loading || !sleepTime || !wakeTime}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Activity className="h-4 w-4" />
                Analyze Sleep Cycle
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

            {/* Sleep Duration Card */}
            <div className="p-4 rounded-xl border">
              <p className="text-lg font-bold">{result.sleepSchedule.duration}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {result.sleepSchedule.sleepTime} → {result.sleepSchedule.wakeTime}
              </p>
            </div>

            {/* Sleep Quality */}
            <div className="p-4 rounded-xl border">
              <div className="flex justify-between text-xs font-semibold">
                <span>Sleep Quality</span>
                <span className={cn(getSleepTextColor(result.sleepQuality.percentage))}>
                  {result.sleepQuality.quality}
                </span>
              </div>
              <div className="h-2 bg-secondary rounded-full mt-2">
                <div
                  className={cn("h-full rounded-full", getSleepColor(result.sleepQuality.percentage))}
                  style={{ width: `${result.sleepQuality.percentage}%` }}
                />
              </div>
            </div>

            {/* Recommendations */}
            {result.recommendations.length > 0 && (
              <div className="p-4 rounded-xl border space-y-2">
                <p className="text-xs font-semibold flex gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  Recommended Actions
                </p>
                <ul className="text-xs space-y-1">
                  {result.recommendations.map((rec: string, i: number) => (
                    <li key={i}>{i + 1}. {rec}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Full Analysis */}
            <div className="text-xs whitespace-pre-wrap border-l-2 pl-3 text-muted-foreground">
              {result.analysis}
            </div>
          </div>
        )}
      </div>
    </CardWrapper>
  );
}