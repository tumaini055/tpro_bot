// FIX: Removed self-import of `SocialPlatform` which was causing a conflict with its own declaration on this line.

export type View = 'dashboard' | 'content-generator' | 'growth-advisor' | 'analytics' | 'competitor-analysis' | 'settings' | 'trend-tracker' | 'growth-planner';

export enum SocialPlatform {
  Instagram = 'Instagram',
  TikTok = 'TikTok',
  YouTube = 'YouTube',
}

export enum ContentType {
  PostCaption = 'Post Caption',
  VideoIdea = 'Video Idea',
  InstagramReels = 'Instagram Reels',
  Hashtags = 'Hashtag Strategy',
  ProfileBio = 'Profile Bio',
}

export interface CompetitorReport {
  competitorName: string;
  summary: string;
  contentPillars: string[];
  strengths: string[];
  weaknesses: string[];
  takeaways: string[];
  followerGrowthRate: number;
  engagementRate: number;
}

export type ConnectionStatus = Partial<Record<SocialPlatform, string>>;

export interface Trend {
  title: string;
  description: string;
  actionability: 'High' | 'Medium' | 'Low';
  example: string;
}

export interface ScheduledPost {
  id: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  platforms: SocialPlatform[];
  scheduledAt: Date;
}

export interface AnalyticsData {
  keyMetrics: {
    totalFollowers: { value: string; change: string; isPositive: boolean };
    engagementRate: { value: string; change: string; isPositive: boolean };
    totalViews: { value: string; change: string; isPositive: boolean };
    newSubscribers: { value: string; change: string; isPositive: boolean };
  };
  followerGrowth: { name: string; followers: number; posts: number; }[];
  engagementByPostType: { type: string; likes: number; comments: number; shares: number }[];
  audienceDemographics: { name: string; value: number }[];
}

export interface PersonalizationData {
  niche: string;
  experience: string;
  followerTier: string;
}

export interface RealtimeAnalyticsInput {
  totalFollowers: number;
  engagementRate: number;
  totalViews: number;
  newSubscribers: number;
}

export interface User {
  email: string;
  password: string;
  name?: string;
  profilePicture?: string;
}

export interface GrowthStrategy {
  strategyTitle: string;
  summary: string;
  contentStrategy: {
    pillars: string[];
    formats: string[];
    postingFrequency: string;
  };
  engagementTactics: string[];
  growthHacks: string[];
  metricsToTrack: string[];
}