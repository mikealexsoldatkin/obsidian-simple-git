/**
 * Explicitly typed access to the few Node.js APIs the plugin needs.
 *
 * The code does not rely on `@types/node` here, so its types stay well defined even
 * when the Node typings are not available (e.g. in Obsidian's automated plugin review).
 */
import * as childProcess from 'child_process';
import * as nodeProcess from 'process';

export type Env = Record<string, string | undefined>;

interface ExecSyncOptions {
	cwd?: string;
	env?: Env;
	timeout?: number;
}

interface ChildProcessModule {
	execSync(command: string, options?: ExecSyncOptions): { toString(): string };
}

interface ProcessModule {
	env: Env;
}

const cp = childProcess as unknown as ChildProcessModule;
const proc = nodeProcess as unknown as ProcessModule;

/** Runs a shell command synchronously and returns its stdout as a string. */
export function execSync(command: string, options?: ExecSyncOptions): string {
	return cp.execSync(command, options).toString();
}

/** The environment variables of the current process. */
export function getProcessEnv(): Env {
	return proc.env;
}
