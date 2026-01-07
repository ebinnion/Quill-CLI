import { existsSync, readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

interface QuillConfig {
  dataDir?: string;
}

const DEFAULT_QUILL_PATH = join(
  homedir(),
  'Library',
  'Application Support',
  'Quill'
);

const CONFIG_FILE = join(homedir(), '.quillrc');

function loadConfigFile(): QuillConfig | null {
  if (!existsSync(CONFIG_FILE)) {
    return null;
  }
  try {
    const content = readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(content) as QuillConfig;
  } catch {
    return null;
  }
}

export function resolveDataDir(flagValue?: string): string {
  // 1. CLI flag takes priority
  if (flagValue) {
    if (!existsSync(flagValue)) {
      throw new Error(`Specified path does not exist: ${flagValue}`);
    }
    return flagValue;
  }

  // 2. Environment variable
  const envPath = process.env.QUILL_DATA_DIR;
  if (envPath) {
    if (!existsSync(envPath)) {
      throw new Error(`QUILL_DATA_DIR path does not exist: ${envPath}`);
    }
    return envPath;
  }

  // 3. Config file
  const config = loadConfigFile();
  if (config?.dataDir) {
    if (!existsSync(config.dataDir)) {
      throw new Error(`Config file dataDir does not exist: ${config.dataDir}`);
    }
    return config.dataDir;
  }

  // 4. Auto-detect default location
  if (existsSync(DEFAULT_QUILL_PATH)) {
    return DEFAULT_QUILL_PATH;
  }

  throw new Error(
    `Could not find Quill data directory. Tried:\n` +
    `  - Default: ${DEFAULT_QUILL_PATH}\n\n` +
    `Please specify the path using one of:\n` +
    `  - --db-path flag\n` +
    `  - QUILL_DATA_DIR environment variable\n` +
    `  - ~/.quillrc config file with {"dataDir": "/path/to/Quill"}`
  );
}

export function getDbPath(dataDir: string): string {
  const dbPath = join(dataDir, 'quill.db');
  if (!existsSync(dbPath)) {
    throw new Error(`Database not found at: ${dbPath}`);
  }
  return dbPath;
}
