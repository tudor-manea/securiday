// app/api/logout/route.ts
import { NextResponse } from 'next/server';
import  getSession  from '@/lib/session'; 

export async function POST() {
  try {
    
    const session = await getSession();

    
    if (!session.id) {
      return NextResponse.json({ message: 'No active session' }, { status: 401 });
    }

    
    await session.destroy();
    console.log('Session destroyed');

    
    return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'), {
      status: 302,
    });
  } catch (error) {
    console.error('Logout Error:', error);
    return NextResponse.json({ error: 'Failed to logout' }, { status: 500 });
  }
}