import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const completed = searchParams.get('completed');
  
  const params = new URLSearchParams();
  if (date) params.append('date', date);
  if (completed) params.append('completed', completed);

  const url = `${BACKEND_URL}/todos${params.toString() ? `?${params.toString()}` : ''}`;

  const res = await axios.get(url);
  return NextResponse.json(res.data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  
  const res = await axios.post(`${BACKEND_URL}/todos`, body);
  return NextResponse.json(res.data);
}
