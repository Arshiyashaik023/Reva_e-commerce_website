import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
];

const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

export async function POST(request: NextRequest): Promise<NextResponse> {
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No video file provided for upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid video format. Permitted formats: MP4, WebM, MOV." },
        { status: 400 }
      );
    }

    if (file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json(
        { error: "Video file size exceeds 50MB limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const storagePath = `videos/${uniqueId}-${safeName}`;

    const supabase = await createAdminServerClient();
    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from("reels")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr || !uploadData) {
      console.error("Reel storage upload error:", uploadErr);
      return NextResponse.json(
        { error: uploadErr?.message || "Failed to upload video to reels bucket." },
        { status: 500 }
      );
    }

    const { data: pubData } = supabase.storage
      .from("reels")
      .getPublicUrl(uploadData.path);

    return NextResponse.json({
      success: true,
      url: pubData.publicUrl,
      path: uploadData.path,
    });
  } catch (err) {
    console.error("Reel video upload exception:", err);
    return NextResponse.json(
      { error: "Internal server error during video upload." },
      { status: 500 }
    );
  }
}
