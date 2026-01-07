# quill-cli

CLI for exporting [Quill Meetings](https://www.quillmeetings.com/) transcripts and notes.

Quill is a macOS app that provides local AI-powered meeting transcriptions and notes. This CLI lets you export that data for use in other tools like Obsidian, Notion, or your own scripts.

## Installation

```bash
git clone <repo-url>
cd quill-cli
npm install
npm link
```

This makes the `quill` command available globally.

## Usage

### List meetings

```bash
# List recent meetings
quill list

# List more meetings
quill list --limit 50

# Filter by time
quill list --since 7d    # Last 7 days
quill list --since 24h   # Last 24 hours
quill list --since 2w    # Last 2 weeks

# Search by title
quill list --search "standup"
```

### Export notes

```bash
# Export notes from the most recent meeting
quill export --latest --notes

# Export by meeting ID (short or full)
quill export d203c00f --notes

# Export by title (partial match)
quill export "Security Update" --notes

# Select a specific note template
quill export --latest --notes --note-title "Product Meeting"
```

### Export transcript

```bash
# Export transcript with timestamps and speaker names
quill export --latest --transcript

# Redirect to file
quill export --latest --transcript > meeting-transcript.md
```

## Configuration

The CLI automatically finds your Quill data in the default macOS location:

```
~/Library/Application Support/Quill/
```

You can override this with (in priority order):

1. **CLI flag:** `quill --db-path /path/to/Quill list`
2. **Environment variable:** `export QUILL_DATA_DIR=/path/to/Quill`
3. **Config file:** Create `~/.quillrc` with:
   ```json
   {
     "dataDir": "/path/to/Quill"
   }
   ```

## Output Format

All output is Markdown, suitable for piping to files or other tools:

```bash
# Save to Obsidian vault
quill export --latest --notes > ~/Obsidian/Meetings/$(date +%Y-%m-%d)-meeting.md

# Pipe to clipboard (macOS)
quill export --latest --notes | pbcopy
```

## Requirements

- Node.js 18+
- macOS (Quill is a macOS app)
- Quill Meetings app with existing meeting data

## Security Notes

- This tool reads your local Quill database containing meeting transcripts
- Transcripts may contain sensitive business information
- Output goes to stdout - be mindful when redirecting to files or piping to other tools

## License

MIT
