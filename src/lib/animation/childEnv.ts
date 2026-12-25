/**
 * The environment given to ffmpeg and ffprobe.
 *
 * A child process inherits the server's whole environment unless it is handed its own, and the
 * server's environment also holds the payment gateway's keys and the database key. The encoders
 * need none of that, and they read files that visitors upload. So they get only the command
 * search path, the library path, the locale and the temp-folder settings below.
 *
 * Every spawn in the studio passes `env: childProcessEnv()`; credentialIsolation.test.ts fails on
 * one that does not.
 */
export function childProcessEnv(): NodeJS.ProcessEnv {
  const { PATH, LD_LIBRARY_PATH, LANG, LC_ALL, TMPDIR, TEMP, TMP, SystemRoot } = process.env;
  const picked: Record<string, string | undefined> = { PATH, LD_LIBRARY_PATH, LANG, LC_ALL, TMPDIR, TEMP, TMP, SystemRoot };
  const env: Record<string, string> = {};
  for (const [name, value] of Object.entries(picked)) {
    if (value !== undefined) env[name] = value;
  }
  // Next's types make NODE_ENV a required key of ProcessEnv; the encoders do not get it on purpose.
  return env as NodeJS.ProcessEnv;
}

/** The names childProcessEnv() may pass on (for tests and review). */
export const CHILD_ENV_NAMES = ["PATH", "LD_LIBRARY_PATH", "LANG", "LC_ALL", "TMPDIR", "TEMP", "TMP", "SystemRoot"] as const;
