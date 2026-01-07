export interface Meeting {
  id: string;
  title: string | null;
  start: number;
  end: number;
  audio_transcript: string | null;
}

export interface Note {
  id: string;
  meeting_id: string;
  title: string | null;
  body: string | null;
  template_id: string | null;
}

export interface TranscriptBlock {
  from: number;
  to: number;
  text: string;
  speaker_id?: string;
  source?: string;
}

export interface Transcript {
  startTime: number;
  endTime: number;
  blocks: TranscriptBlock[];
}

export interface SpeakerMapping {
  [speakerId: string]: string;
}
