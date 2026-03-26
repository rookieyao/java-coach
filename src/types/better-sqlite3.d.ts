declare module "better-sqlite3" {
  export interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  export interface Statement<TResult = unknown> {
    run(...parameters: unknown[]): RunResult;
    get(...parameters: unknown[]): TResult | undefined;
    all(...parameters: unknown[]): TResult[];
  }

  export interface DatabaseOptions {
    readonly?: boolean;
    fileMustExist?: boolean;
    timeout?: number;
    verbose?: ((message: string) => void) | undefined;
  }

  export default class Database {
    constructor(filename: string, options?: DatabaseOptions);
    exec(sql: string): this;
    prepare<TResult = unknown>(sql: string): Statement<TResult>;
    transaction<T extends (...args: never[]) => unknown>(fn: T): T;
    close(): void;
  }
}
