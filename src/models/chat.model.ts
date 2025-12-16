export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ChatMessage {
  sender: 'user' | 'ai' | 'system';
  text: string;
  sources?: GroundingSource[];
  isLoading?: boolean;
}
