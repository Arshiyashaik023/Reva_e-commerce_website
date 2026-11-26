import { NextRequest, NextResponse } from "next/server";
import { verifyAdminApi } from "@/lib/adminAuth";
import { createAdminServerClient } from "@/lib/supabaseAuthServer";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest): Promise<NextResponse> {
  // 1. Strict server-side admin verification
  const auth = await verifyAdminApi();
  if (auth.errorResponse) {
    return auth.errorResponse;
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided for upload." },
        { status: 400 }
      );
    }

    // 2. Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            "Invalid file format. Only JPEG, PNG, WEBP, and AVIF are permitted.",
        },
        { status: 400 }
      );
    }

    // 3. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds the 5MB upload limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 4. Generate clean storage key
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const storagePath = `catalog/${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)}-${safeName}`;

    // 5. Upload via authenticated Supabase server client
    const supabase = await createAdminServerClient();
    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from("product-images")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr || !uploadData) {
      console.error("Storage upload error:", uploadErr);
      return NextResponse.json(
        { error: uploadErr?.message || "Failed to upload image to storage." },
        { status: 500 }
      );
    }

    // 6. Obtain public CDN URL
    const { data: pubData } = supabase.storage
      .from("product-images")
      .getPublicUrl(uploadData.path);

    return NextResponse.json({
      success: true,
      url: pubData.publicUrl,
      path: uploadData.path,
    });
  } catch (err) {
    console.error("Upload handler exception:", err);
    return NextResponse.json(
      { error: "Internal server error during upload." },
      { status: 500 }
    );
  }
}
