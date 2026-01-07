import type { Meeting, Note, Transcript, SpeakerMapping } from '../types.js';

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(startMs: number, endMs: number): string {
  const durationMin = Math.round((endMs - startMs) / 60000);
  if (durationMin < 60) {
    return `${durationMin} minutes`;
  }
  const hours = Math.floor(durationMin / 60);
  const mins = durationMin % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
}

function formatTimestamp(ms: number, startTime: number): string {
  const elapsed = ms - startTime;
  const totalSecs = Math.floor(elapsed / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `[${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}]`;
}

export function formatNoteAsMarkdown(meeting: Meeting, note: Note): string {
  const title = meeting.title || 'Untitled Meeting';
  const date = formatDate(meeting.start);
  const duration = formatDuration(meeting.start, meeting.end);

  let output = `# ${title}\n\n`;
  output += `**Date:** ${date}\n`;
  output += `**Duration:** ${duration}\n`;

  if (note.title) {
    output += `**Note:** ${note.title}\n`;
  }

  output += `\n---\n\n`;
  output += note.body || '';

  return output;
}

export function formatTranscriptAsMarkdown(
  meeting: Meeting,
  speakers: SpeakerMapping
): string {
  if (!meeting.audio_transcript) {
    throw new Error('Meeting has no transcript');
  }

  const transcript: Transcript = JSON.parse(meeting.audio_transcript);
  const title = meeting.title || 'Untitled Meeting';
  const date = formatDate(meeting.start);
  const duration = formatDuration(meeting.start, meeting.end);

  let output = `# ${title} - Transcript\n\n`;
  output += `**Date:** ${date}\n`;
  output += `**Duration:** ${duration}\n`;
  output += `\n---\n\n`;

  for (const block of transcript.blocks) {
    const timestamp = formatTimestamp(block.from, transcript.startTime);
    const speaker = block.speaker_id
      ? speakers[block.speaker_id] || 'Unknown'
      : 'Unknown';
    output += `${timestamp} **${speaker}:** ${block.text}\n\n`;
  }

  return output;
}
