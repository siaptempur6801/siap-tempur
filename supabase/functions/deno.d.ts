declare const Deno: {
  readonly env: {
    get(key: string): string | undefined
  }
  serve(handler: (request: Request) => Response | Promise<Response>): void
}

declare module 'jsr:@supabase/functions-js/edge-runtime.d.ts' {}
