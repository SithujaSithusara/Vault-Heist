import { getAppOrigin } from '@/src/auth/google';
import { getCurrentSession } from '@/src/auth/sessions';
import {recordHeistEvent,type HeistEvent,} from '@/src/heists/results';

export const runtime = 'nodejs';

const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function isHeistEvent(value: unknown): value is HeistEvent {
  return (
    value === 'vault-opened' ||
    value === 'fruit-collected' ||
    value === 'captured' ||
    value === 'extracted'
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ runId: string }> },
) {
  const headers = { 'Cache-Control': 'no-store' };

  if (request.headers.get('origin') !== getAppOrigin().origin) {
    return Response.json(
      { error: 'forbidden' },
      { status: 403, headers },
    );
  }

  const { runId } = await params;

  if (!uuidPattern.test(runId)) {
    return Response.json(
      { error: 'invalid-run' },
      { status: 400, headers },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } 
  catch {
    return Response.json(
      { error: 'invalid-json' },
      { status: 400, headers },
    );
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('event' in body) ||
    !isHeistEvent(body.event)
  ) {
    return Response.json(
      { error: 'invalid-event' },
      { status: 400, headers },
    );
  }

  try {
    const session = await getCurrentSession();

    if (!session) {
      return Response.json(
        { error: 'signed-out' },
        { status: 401, headers },
      );
    }

    const result = await recordHeistEvent(
      session,
      runId,
      body.event,
    );

    if (result === 'signed-out') {
      return Response.json(
        { error: result },
        { status: 401, headers },
      );
    }

    if (result === 'unavailable') {
      return Response.json(
        { error: result },
        { status: 409, headers },
      );
    }

    return Response.json({ result }, { headers });
  } 
  catch (error) {
    console.error('Could not record heist event.', error);

    return Response.json(
      { error: 'save-failed' },
      { status: 503, headers },
    );
  }
}