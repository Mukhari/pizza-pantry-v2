import { NextResponse } from 'next/server';
import { healthCheck } from '@/lib/db-init';

export async function GET() {
  try {
    const health = await healthCheck();
    
    const status = health.status === 'healthy' ? 200 : 500;
    
    return NextResponse.json(health, { status });
  } catch (error) {
    return NextResponse.json({
      status: 'error',
      database: 'connection_failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}