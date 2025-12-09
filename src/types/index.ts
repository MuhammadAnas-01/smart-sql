export interface User {
  _id: string;
  email: string;
  name: string;
  avatar?: string;
  githubId?: string;
  isEmailVerified: boolean;
  lastLogin: string;
  preferences: {
    theme: 'light' | 'dark';
    language: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  metadata?: {
    sqlQuery?: string;
    explanation?: string;
    chartConfig?: ChartConfig;
    queryResults?: {
      count: number;
      sampleData: any[];
    };
    executionTime?: number;
    resultCount?: number;
  };
}

export interface Conversation {
  _id: string;
  title: string;
  user: string;
  type: 'json' | 'csv' | 'mongodb' | 'postgresql';
  connectionConfig: {
    fileName?: string;
    filePath?: string;
    fileSize?: number;
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
    ssl?: boolean;
  };
  dataPreview?: any;
  schema?: any;
  messages: Message[];
  isActive: boolean;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChartConfig {
  chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'area';
  title: string;
  xAxis: string;
  yAxis: string;
  series?: string;
  data: any[];
  colors?: string[];
  description?: string;
}

export interface DatabaseConnection {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
}

export interface AuthResponse {
  message: string;
  token?: string;
  user?: User;
  needsVerification?: boolean;
  verificationUrl?: string;
}

export interface RegisterResult {
  success: boolean;
  needsVerification: boolean;
  verificationUrl?: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetLink: string;
  token: string;
  expiresAt: string;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message: string;
  data?: T;
  error?: string;
}
