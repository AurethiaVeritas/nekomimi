import request from 'supertest';
import app from '../../server/index';
import { bootstrapTestUser } from '../helpers/auth';

// This suite has isolated settings and no configured paths. The server must
// deliver a named startup error, then close without leaving a job running.
describe('Scan startup errors', () => {
  let cookie: string;
  beforeAll(async () => {
    const auth = await bootstrapTestUser(request(app), 'scan-event-qa');
    cookie = auth.cookie!;
  });

  it.each(['/api/scan/stream', '/api/scan/alignment'])('emits a browser-compatible scan_error from %s', async endpoint => {
    const response = await request(app).get(endpoint).set('Cookie', cookie);
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/event-stream');
    expect(response.text.split('\n')[0]).toBe('event: scan_error');
    expect(response.text).toContain('No scan paths set');
    const active = await request(app).get('/api/scan/active').set('Cookie', cookie);
    expect(active.body).toEqual({ jobId: null, status: 'idle' });
  });
});
