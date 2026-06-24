import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8000';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ todoId: string }> }) {
  const todoId = (await params).todoId;
  const body = await request.json();
  
  const res = await axios.put(`${BACKEND_URL}/todos/${todoId}`, body);
  return NextResponse.json(res.data);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ todoId: string }> }) {
  const todoId = (await params).todoId;
  
  const res = await axios.delete(`${BACKEND_URL}/todos/${todoId}`);
  return NextResponse.json(res.data);
}
