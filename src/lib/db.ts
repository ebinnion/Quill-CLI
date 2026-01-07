import Database from 'better-sqlite3';
import type { Meeting, Note, SpeakerMapping } from '../types.js';

export class QuillDb {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath, { readonly: true });
  }

  listMeetings(options: {
    limit?: number;
    since?: number;
    search?: string;
  } = {}): Meeting[] {
    const { limit: rawLimit = 20, since, search } = options;
    const limit = Math.min(rawLimit, 500);

    let query = `
      SELECT id, title, start, end
      FROM Meeting
      WHERE audio_transcript IS NOT NULL
        AND length(audio_transcript) > 100
    `;
    const params: (string | number)[] = [];

    if (since) {
      query += ` AND start >= ?`;
      params.push(since);
    }

    if (search) {
      query += ` AND title LIKE ?`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY start DESC LIMIT ?`;
    params.push(limit);

    return this.db.prepare(query).all(...params) as Meeting[];
  }

  getMeeting(identifier: string): Meeting | null {
    // Try exact ID match first
    let meeting = this.db.prepare(
      `SELECT id, title, start, end, audio_transcript
       FROM Meeting WHERE id = ?`
    ).get(identifier) as Meeting | undefined;

    if (meeting) return meeting;

    // Try partial ID match (short IDs)
    meeting = this.db.prepare(
      `SELECT id, title, start, end, audio_transcript
       FROM Meeting WHERE id LIKE ?`
    ).get(`${identifier}%`) as Meeting | undefined;

    if (meeting) return meeting;

    // Try title search
    meeting = this.db.prepare(
      `SELECT id, title, start, end, audio_transcript
       FROM Meeting
       WHERE title LIKE ?
       ORDER BY start DESC
       LIMIT 1`
    ).get(`%${identifier}%`) as Meeting | undefined;

    return meeting || null;
  }

  getLatestMeeting(): Meeting | null {
    return this.db.prepare(
      `SELECT id, title, start, end, audio_transcript
       FROM Meeting
       WHERE audio_transcript IS NOT NULL
         AND length(audio_transcript) > 100
       ORDER BY start DESC
       LIMIT 1`
    ).get() as Meeting | null;
  }

  getNotesForMeeting(meetingId: string): Note[] {
    return this.db.prepare(
      `SELECT id, meeting_id, title, body, template_id
       FROM Note
       WHERE meeting_id = ? AND body IS NOT NULL AND length(body) > 0
       ORDER BY title`
    ).all(meetingId) as Note[];
  }

  getSpeakerMappings(meetingId: string): SpeakerMapping {
    const rows = this.db.prepare(
      `SELECT cm.speaker_id, c.name
       FROM ContactMeeting cm
       JOIN Contact c ON cm.contact_id = c.id
       WHERE cm.meeting_id = ?`
    ).all(meetingId) as { speaker_id: string; name: string }[];

    const mappings: SpeakerMapping = {};
    for (const row of rows) {
      mappings[row.speaker_id] = row.name;
    }
    return mappings;
  }

  close(): void {
    this.db.close();
  }
}
