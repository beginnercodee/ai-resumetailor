import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { existsSync } from 'node:fs';

const root = fileURLToPath(new URL('../', import.meta.url));
// Test the real route and policy, while keeping network credentials and SDK calls out.
const mockGemini = 'data:text/javascript,' + encodeURIComponent(`
  export const prompts = [];
  export class GoogleGenerativeAI {
    getGenerativeModel() {
      return { generateContent: async (prompt) => {
        prompts.push(prompt);
        return { response: { text: () => "# Fictional Demo" } };
      }};
    }
  }`);
const mockNext = 'data:text/javascript,' + encodeURIComponent(
  'export const NextResponse = {json(data, init) {return Response.json(data, init)}}');
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@google/generative-ai') return { url: mockGemini, shortCircuit: true };
    if (specifier === 'next/server') return { url: mockNext, shortCircuit: true };
    if (specifier.startsWith('@/')) {
      return { url: pathToFileURL(resolve(root, 'src', specifier.slice(2) + '.ts')).href, shortCircuit: true };
    }
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const path = resolve(dirname(fileURLToPath(context.parentURL)), specifier + '.ts');
      if (existsSync(path)) return { url: pathToFileURL(path).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  }
});
const { POST } = await import('../src/app/api/tailor/route.ts');
const { SAMPLE_PROFILES } = await import('../src/lib/sample-data.ts');
const { prompts } = await import(mockGemini);
const post = (body) => POST(new Request('http://localhost/api/tailor', {
  method:'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body),
}));

test('both built-in samples resolve server-side and reach the mocked Gemini call', async () => {
  const prev = process.env.GOOGLE_API_KEY;
  process.env.GOOGLE_API_KEY = 'test-only-no-network';
  try {
    for (const sample of SAMPLE_PROFILES) {
      const r = await post({sampleId:sample.id});
      assert.equal(r.status,200);
      assert.equal((await r.json()).result,'# Fictional Demo');
      assert.ok(prompts.at(-1).includes(sample.resume));
      assert.ok(prompts.at(-1).includes(sample.jobDescription));
    }
    assert.equal(prompts.length, SAMPLE_PROFILES.length);
  } finally {
    if (prev === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY=prev;
  }
});

test('arbitrary, unknown, extra-field and malformed payloads fail before any AI call', async () => {
  const before = prompts.length;
  const invalid = [null, [], 'private', {}, {sampleId:'unknown'}, {sampleId:42},
    {sampleId:'__proto__'}, {resume:'PRIVATE-CV',job:'PRIVATE-JD'},
    {sampleId:'fullstack-dev',resume:'PRIVATE-CV'},
    {sampleId:'product-designer',job:'PRIVATE-JD'},
    {sampleId:'fullstack-dev',extra:{secret:'PRIVATE'}}];
  for (const body of invalid) assert.equal((await post(body)).status,400,JSON.stringify(body));
  const malformed = new Request('http://localhost/api/tailor',{method:'POST',body:'{broken'});
  assert.equal((await POST(malformed)).status,400);
  assert.equal(prompts.length,before);
});
