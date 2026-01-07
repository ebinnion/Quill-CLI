#!/usr/bin/env node

import { Command } from 'commander';
import { listCommand } from './commands/list.js';
import { exportCommand } from './commands/export.js';

const program = new Command();

program
  .name('quill')
  .description('CLI for exporting Quill Meetings transcripts and notes')
  .version('0.1.0')
  .option('--db-path <path>', 'Path to Quill data directory');

program
  .command('list')
  .description('List meetings')
  .option('-l, --limit <number>', 'Number of meetings to show (max 500)', '20')
  .option('-s, --since <duration>', 'Show meetings since (e.g., 7d, 24h, 2w)')
  .option('--search <query>', 'Filter by title')
  .action((options) => {
    const globalOpts = program.opts();
    listCommand({ ...options, dbPath: globalOpts.dbPath });
  });

program
  .command('export [identifier]')
  .description('Export meeting notes or transcript')
  .option('-n, --notes', 'Export AI-generated notes (default)')
  .option('-t, --transcript', 'Export transcript')
  .option('--latest', 'Export the most recent meeting')
  .option('--note-title <title>', 'Select note by title (partial match)')
  .action((identifier, options) => {
    const globalOpts = program.opts();
    exportCommand(identifier, { ...options, dbPath: globalOpts.dbPath });
  });

program.parse();
