import chalk from 'chalk';
import { QuillDb } from '../lib/db.js';
import { resolveDataDir, getDbPath } from '../lib/config.js';
import {
  formatNoteAsMarkdown,
  formatTranscriptAsMarkdown,
} from '../lib/formatters.js';
import type { Meeting, Note } from '../types.js';

interface ExportOptions {
  notes?: boolean;
  transcript?: boolean;
  latest?: boolean;
  noteTitle?: string;
  dbPath?: string;
}

function selectNote(notes: Note[], noteTitle?: string): Note | null {
  if (notes.length === 0) {
    return null;
  }

  if (noteTitle) {
    const match = notes.find(
      (n) => n.title?.toLowerCase().includes(noteTitle.toLowerCase())
    );
    if (!match) {
      const available = notes.map((n) => n.title || '(untitled)').join(', ');
      throw new Error(
        `No note matching "${noteTitle}". Available: ${available}`
      );
    }
    return match;
  }

  // If only one note, use it
  if (notes.length === 1) {
    return notes[0];
  }

  // Multiple notes - list them and ask user to specify
  console.error(chalk.yellow('Multiple notes found for this meeting:'));
  for (const note of notes) {
    console.error(`  - ${note.title || '(untitled)'}`);
  }
  console.error(chalk.yellow('\nUse --note-title to select one.'));
  process.exit(1);
}

export function exportCommand(
  identifier: string | undefined,
  options: ExportOptions
): void {
  try {
    const dataDir = resolveDataDir(options.dbPath);
    const dbPath = getDbPath(dataDir);
    const db = new QuillDb(dbPath);

    let meeting: Meeting | null;

    if (options.latest) {
      meeting = db.getLatestMeeting();
      if (!meeting) {
        throw new Error('No meetings found');
      }
    } else if (identifier) {
      meeting = db.getMeeting(identifier);
      if (!meeting) {
        throw new Error(`No meeting found matching: ${identifier}`);
      }
    } else {
      throw new Error(
        'Please specify a meeting ID, title, or use --latest'
      );
    }

    // Default to notes if neither flag specified
    const exportNotes = options.notes || !options.transcript;
    const exportTranscript = options.transcript;

    if (exportTranscript) {
      const speakers = db.getSpeakerMappings(meeting.id);
      const output = formatTranscriptAsMarkdown(meeting, speakers);
      console.log(output);
    } else if (exportNotes) {
      const notes = db.getNotesForMeeting(meeting.id);
      const note = selectNote(notes, options.noteTitle);

      if (!note) {
        throw new Error('No notes found for this meeting');
      }

      const output = formatNoteAsMarkdown(meeting, note);
      console.log(output);
    }

    db.close();
  } catch (error) {
    console.error(chalk.red((error as Error).message));
    process.exit(1);
  }
}
