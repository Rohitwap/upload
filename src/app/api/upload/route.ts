import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

export async function POST(request: Request) {
  try {
    // 1. Ensure uploads directory exists
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // 2. Get file from form data
    const formData = await request.formData();
    const file = formData.get('image') as File | null;

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { message: 'No valid file received' },
        { status: 400 }
      );
    }

    // 3. Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: 'Only JPG, PNG, and WEBP files are allowed' },
        { status: 400 }
      );
    }

    // 4. Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: 'File size exceeds 5MB limit' },
        { status: 400 }
      );
    }

    // 5. Process the file
    const buffer = Buffer.from(await file.arrayBuffer());
    const safeFilename = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const filePath = path.join(uploadDir, safeFilename);

    // 6. Save file
    await writeFile(filePath, buffer);

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      fileName: safeFilename,
      fileUrl: `/uploads/${safeFilename}`,
      size: file.size,
      type: file.type
    });

  } catch (error) {
    console.error('Server upload error:', error);
    return NextResponse.json(
      { 
        success: false,
        message: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}