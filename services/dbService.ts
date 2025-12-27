
import { User, AnalysisResult, UserPreferences } from "../types";

/**
 * MoodScan Database Service (Supabase Cloud Version)
 */

const SUPABASE_URL = "https://gmtkzaunqwcpxpvwjdgx.supabase.co"; 
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdtdGt6YXVucXdjcHhwdndqZGd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NDI3MDEsImV4cCI6MjA4MjQxODcwMX0.jx0BoN8KFwzm4YUTpYtjHfw7pXtARxi6U1HqgosNKXw"; 

export class DatabaseService {
  private static isOnline: boolean = true;

  private static async request(endpoint: string, method: string = 'GET', body?: any, params: string = '') {
    const url = `${SUPABASE_URL}/rest/v1/${endpoint}${params}`;
    const headers: any = {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `Supabase error: ${response.status}`);
      }

      this.isOnline = true;
      return await response.json();
    } catch (error) {
      console.error(`Supabase Request Failed [${endpoint}]:`, error);
      this.isOnline = false;
      throw error;
    }
  }

  static async initDb(): Promise<void> {
    // Ping simple pour vérifier la connectivité
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/users?select=id&limit=1`, {
        headers: { 'apikey': SUPABASE_KEY }
      });
      this.isOnline = true;
    } catch (e) {
      this.isOnline = false;
    }
  }

  static checkConnectionStatus(): boolean {
    return this.isOnline;
  }

  static async verifyUser(email: string, password: string): Promise<User | null> {
    try {
      const users = await this.request('users', 'GET', undefined, `?email=eq.${email.toLowerCase()}&password=eq.${password}`);
      if (users && users.length > 0) {
        return { 
          id: users[0].id, 
          email: users[0].email, 
          createdAt: users[0].created_at 
        };
      }
    } catch (e) {
      console.error("Vérification utilisateur échouée", e);
    }
    return null;
  }

  static async getUser(email: string): Promise<User | null> {
    try {
      const users = await this.request('users', 'GET', undefined, `?email=eq.${email.toLowerCase()}`);
      if (users && users.length > 0) {
        return { 
          id: users[0].id, 
          email: users[0].email, 
          createdAt: users[0].created_at 
        };
      }
    } catch (e) {
      console.error("Récupération utilisateur échouée", e);
    }
    return null;
  }

  static async createUser(email: string, password: string): Promise<User> {
    const userId = Math.random().toString(36).substr(2, 9);
    const newUser = {
      id: userId,
      email: email.toLowerCase(),
      password: password,
      created_at: new Date().toISOString()
    };

    const result = await this.request('users', 'POST', newUser);
    await this.request('preferences', 'POST', { user_id: userId, theme: 'light' });

    if (!result || result.length === 0) throw new Error("Échec de création");
    
    return { 
      id: result[0].id, 
      email: result[0].email, 
      createdAt: result[0].created_at 
    };
  }

  static async saveAnalysis(analysis: AnalysisResult): Promise<void> {
    await this.request('analyses', 'POST', {
      id: analysis.id,
      user_id: analysis.userId,
      emotion: analysis.emotion,
      confidence: analysis.confidence,
      description: analysis.description,
      suggestions: analysis.suggestions, // Stockage JSONB
      motivation: analysis.motivation,
      timestamp: analysis.timestamp
    });
  }

  static async getHistory(userId: string): Promise<AnalysisResult[]> {
    try {
      const results = await this.request('analyses', 'GET', undefined, `?user_id=eq.${userId}&order=timestamp.desc`);
      if (!results) return [];
      
      return results.map((r: any) => ({
        id: r.id,
        userId: r.user_id,
        emotion: r.emotion,
        confidence: r.confidence,
        description: r.description,
        suggestions: r.suggestions,
        motivation: r.motivation,
        timestamp: r.timestamp
      }));
    } catch (e) {
      return [];
    }
  }

  static async updatePreferences(userId: string, prefs: UserPreferences): Promise<void> {
    await this.request('preferences', 'PATCH', { theme: prefs.theme }, `?user_id=eq.${userId}`);
  }

  static async getPreferences(userId: string): Promise<UserPreferences> {
    try {
      const results = await this.request('preferences', 'GET', undefined, `?user_id=eq.${userId}`);
      if (results && results.length > 0) {
        return { theme: results[0].theme };
      }
    } catch (e) {}
    return { theme: 'light' };
  }
}
