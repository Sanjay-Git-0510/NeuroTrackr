// /**
//  * NeuroTrackr API Client
//  * 
//  * Centralized API client for connecting to Django backend.
//  */

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// interface ApiResponse<T> {
//   data?: T;
//   error?: boolean;
//   message?: string;
//   detail?: any;
// }

// class ApiClient {
//   private baseURL: string;
//   private accessToken: string | null = null;
//   private refreshToken: string | null = null;

//   constructor(baseURL: string) {
//     this.baseURL = baseURL;
//     // Load tokens from localStorage on initialization
//     if (typeof window !== 'undefined') {
//       this.accessToken = localStorage.getItem('access_token');
//       this.refreshToken = localStorage.getItem('refresh_token');
//     }
//   }

//   private async request<T>(
//     endpoint: string,
//     options: RequestInit = {}
//   ): Promise<ApiResponse<T>> {
//     const url = `${this.baseURL}${endpoint}`;
//     const headers: HeadersInit = {
//       'Content-Type': 'application/json',
//       ...options.headers,
//     };

//     // Add auth token if available
//     if (this.accessToken) {
//       headers['Authorization'] = `Bearer ${this.accessToken}`;
//     }

//     try {
//       const response = await fetch(url, {
//         ...options,
//         headers,
//       });

//       // Handle token refresh on 401
//       if (response.status === 401 && this.refreshToken) {
//         const refreshed = await this.refreshAccessToken();
//         if (refreshed) {
//           // Retry original request with new token
//           headers['Authorization'] = `Bearer ${this.accessToken}`;
//           const retryResponse = await fetch(url, {
//             ...options,
//             headers,
//           });
//           return this.handleResponse<T>(retryResponse);
//         }
//       }

//       return this.handleResponse<T>(response);
//     } catch (error) {
//       console.error('API request failed:', error);
//       return {
//         error: true,
//         message: 'Network error. Please check your connection.',
//       };
//     }
//   }

//   private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
//     const data = await response.json().catch(() => ({}));

//     if (!response.ok) {
//       return {
//         error: true,
//         message: data.message || data.detail || 'An error occurred',
//         detail: data.detail || data,
//       };
//     }

//     return { data: data as T };
//   }

//   private async refreshAccessToken(): Promise<boolean> {
//     if (!this.refreshToken) return false;

//     try {
//       const response = await fetch(`${this.baseURL}/auth/token/refresh/`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ refresh: this.refreshToken }),
//       });

//       if (response.ok) {
//         const data = await response.json();
//         this.setTokens(data.access, this.refreshToken);
//         return true;
//       }
//     } catch (error) {
//       console.error('Token refresh failed:', error);
//     }

//     // Refresh failed, clear tokens
//     this.clearTokens();
//     return false;
//   }

//   setTokens(access: string, refresh: string) {
//     this.accessToken = access;
//     this.refreshToken = refresh;
//     if (typeof window !== 'undefined') {
//       localStorage.setItem('access_token', access);
//       localStorage.setItem('refresh_token', refresh);
//     }
//   }

//   clearTokens() {
//     this.accessToken = null;
//     this.refreshToken = null;
//     if (typeof window !== 'undefined') {
//       localStorage.removeItem('access_token');
//       localStorage.removeItem('refresh_token');
//     }
//   }

//   // Authentication endpoints
//   async register(username: string, email: string, password: string, passwordConfirm: string) {
//     return this.request<{
//       message: string;
//       user: any;
//       tokens: { access: string; refresh: string };
//     }>('/auth/register/', {
//       method: 'POST',
//       body: JSON.stringify({ username, email, password, password_confirm: passwordConfirm }),
//     });
//   }

//   async login(username: string, password: string) {
//     const response = await this.request<{
//       message: string;
//       user: any;
//       tokens: { access: string; refresh: string };
//     }>('/auth/login/', {
//       method: 'POST',
//       body: JSON.stringify({ username, password }),
//     });

//     if (response.data?.tokens) {
//       this.setTokens(response.data.tokens.access, response.data.tokens.refresh);
//     }

//     return response;
//   }

//   async logout() {
//     const refreshToken = this.refreshToken;
//     this.clearTokens();
    
//     if (refreshToken) {
//       await this.request('/auth/logout/', {
//         method: 'POST',
//         body: JSON.stringify({ refresh_token: refreshToken }),
//       });
//     }
//   }

//   async forgotPassword(emailOrUsername: string) {
//     return this.request<{ message: string }>('/auth/forgot-password/', {
//       method: 'POST',
//       body: JSON.stringify({ email_or_username: emailOrUsername }),
//     });
//   }

//   async resetPassword(token: string, newPassword: string, newPasswordConfirm: string) {
//     return this.request<{ message: string }>('/auth/reset-password/', {
//       method: 'POST',
//       body: JSON.stringify({
//         token,
//         new_password: newPassword,
//         new_password_confirm: newPasswordConfirm,
//       }),
//     });
//   }

//   async onboarding(data: {
//     name_or_alias: string;
//     age: number;
//     gender?: string;
//     height_cm: number;
//     weight_kg: number;
//     lifestyle_level: string;
//     health_preferences: string;
//     consent_acknowledged: boolean;
//   }) {
//     return this.request<{
//       message: string;
//       profile: any;
//     }>('/auth/onboarding/', {
//       method: 'POST',
//       body: JSON.stringify(data),
//     });
//   }

//   async getProfile() {
//     return this.request<any>('/auth/profile/', {
//       method: 'GET',
//     });
//   }

//   // Health module endpoints
//   async createStressLog(textInput: string, isVoiceTranscription: boolean = false) {
//     return this.request<{
//       id: number;
//       text_input: string;
//       stress_level: number;
//       sentiment_score: number;
//       emotion_classification: string[];
//       detected_triggers: string[];
//       coping_strategies: string[];
//       ai_confidence: number;
//       ai_explanation: string;
//     }>('/health/stress/', {
//       method: 'POST',
//       body: JSON.stringify({
//         text_input: textInput,
//         is_voice_transcription: isVoiceTranscription,
//       }),
//     });
//   }

//   async getStressLogs() {
//     return this.request<any[]>('/health/stress/', {
//       method: 'GET',
//     });
//   }

//   async createSleepLog(sleepTime: string, wakeTime: string, notes: string = '', isVoiceTranscription: boolean = false) {
//     return this.request<{
//       id: number;
//       sleep_time: string;
//       wake_time: string;
//       sleep_duration_hours: number;
//       sleep_efficiency: number;
//       sleep_quality_inference: string;
//       improvement_suggestions: string[];
//       ai_confidence: number;
//     }>('/health/sleep/', {
//       method: 'POST',
//       body: JSON.stringify({
//         sleep_time: sleepTime,
//         wake_time: wakeTime,
//         notes,
//         is_voice_transcription: isVoiceTranscription,
//       }),
//     });
//   }

//   async createNutritionLog(
//     date: string,
//     breakfast: string,
//     lunch: string,
//     dinner: string,
//     snacks: string,
//     isVoiceTranscription: boolean = false
//   ) {
//     return this.request<{
//       id: number;
//       estimated_calories: number;
//       macronutrient_breakdown: any;
//       personalized_feedback: string;
//       ai_confidence: number;
//     }>('/health/nutrition/', {
//       method: 'POST',
//       body: JSON.stringify({
//         date,
//         breakfast,
//         lunch,
//         dinner,
//         snacks,
//         is_voice_transcription: isVoiceTranscription,
//       }),
//     });
//   }

//   async createGoal(category: string, title: string, description: string, targetValue: any) {
//     return this.request<any>('/health/goals/', {
//       method: 'POST',
//       body: JSON.stringify({
//         category,
//         title,
//         description,
//         target_value: targetValue,
//       }),
//     });
//   }

//   async getGoals() {
//     return this.request<any[]>('/health/goals/', {
//       method: 'GET',
//     });
//   }

//   async getStreak() {
//     return this.request<{
//       current_streak: number;
//       longest_streak: number;
//       last_login_date: string;
//     }>('/health/streak/', {
//       method: 'GET',
//     });
//   }

//   async updateStreak() {
//     return this.request<any>('/health/streak/update/', {
//       method: 'POST',
//     });
//   }

//   async generateInsights() {
//     return this.request<{
//       message: string;
//       insights: any[];
//     }>('/insights/', {
//       method: 'POST',
//     });
//   }

//   async getInsights() {
//     return this.request<{
//       insights: any[];
//       available_modules: Record<string, boolean>;
//     }>('/insights/', {
//       method: 'GET',
//     });
//   }

//   async createWomensHealthLog(
//     cycleStartDate: string,
//     cycleEndDate: string | null,
//     symptoms: string[],
//     mood: string,
//     personalNotes: string = ''
//   ) {
//     return this.request<{
//       id: number;
//       cycle_regularity_explanation: string;
//       ovulation_window: any;
//       symptom_pattern_insights: any[];
//       guidance: string;
//       has_sufficient_data: boolean;
//     }>('/health/womens-health/', {
//       method: 'POST',
//       body: JSON.stringify({
//         cycle_start_date: cycleStartDate,
//         cycle_end_date: cycleEndDate,
//         symptoms,
//         mood,
//         personal_notes: personalNotes,
//       }),
//     });
//   }

//   async createBodyCompositionLog(
//     heightCm: number,
//     weightKg: number,
//     age: number,
//     lifestyleLevel: string
//   ) {
//     return this.request<{
//       id: number;
//       bmi: number;
//       estimated_body_fat_percentage: number;
//       composite_body_score: number;
//       ai_explanation: string;
//     }>('/health/body-composition/', {
//       method: 'POST',
//       body: JSON.stringify({
//         height_cm: heightCm,
//         weight_kg: weightKg,
//         age,
//         lifestyle_level: lifestyleLevel,
//       }),
//     });
//   }
// }

// // Export singleton instance
// export const apiClient = new ApiClient(API_BASE_URL);

