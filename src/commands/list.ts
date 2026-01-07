import chalk from 'chalk';
import { QuillDb } from '../lib/db.js';
import { resolveDataDir, getDbPath } from '../lib/config.js';

interface ListOptions {
  limit?: string;
  since?: string;
  search?: string;
  dbPath?: string;
}

function parseSince(since: string): number {
  const match = since.match(/^(\d+)([dhw])$/);
  if (!match) {
    throw new Error(
      `Invalid --since format: ${since}. Use format like "7d", "24h", or "2w"`
    );
  }

  const [, value, unit] = match;
  const num = parseInt(value, 10);
  const now = Date.now();

  switch (unit) {
    case 'h':
      return now - num * 60 * 60 * 1000;
    case 'd':
      return now - num * 24 * 60 * 60 * 1000;
    case 'w':
      return now - num * 7 * 24 * 60 * 60 * 1000;
    default:
      throw new Error(`Unknown time unit: ${unit}`);
  }
}

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-CA'); // YYYY-MM-DD format
}

export function listCommand(options: ListOptions): void {
  try {
    const dataDir = resolveDataDir(options.dbPath);
    const dbPath = getDbPath(dataDir);
    const db = new QuillDb(dbPath);

    const limit = options.limit ? parseInt(options.limit, 10) : 20;
    const since = options.since ? parseSince(options.since) : undefined;

    const meetings = db.listMeetings({
      limit,
      since,
      search: options.search,
    });

    db.close();

    if (meetings.length === 0) {
      console.log(chalk.yellow('No meetings found.'));
      return;
    }

    for (const meeting of meetings) {
      const date = formatDate(meeting.start);
      const title = meeting.title || chalk.dim('(untitled)');
      const shortId = meeting.id.substring(0, 8);

      console.log(
        `${chalk.blue(date)}  ${title.padEnd(45)}  ${chalk.dim(shortId)}`
      );
    }
  } catch (error) {
    console.error(chalk.red((error as Error).message));
    process.exit(1);
  }
}
