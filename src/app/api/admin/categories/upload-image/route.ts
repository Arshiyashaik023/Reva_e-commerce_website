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

/**
 * Validates file magic bytes (signatures) to ensure actual image format matches claimed MIME.
 */
function validateMagicBytes(buffer: Buffer, claimedMime: string): boolean {
  if (buffer.length < 12) return false;

  // JPEG: FF D8 FF
  if (claimedMime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (claimedMime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  // WEBP: RIFF (bytes 0-3) and WEBP (bytes 8-11)
  if (claimedMime === "image/webp") {
    const isRiff =
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46;
    const isWebp =
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50;
    return isRiff && isWebp;
  }

  // AVIF: contains ftypavif or ftypavis in bytes 4-11
  if (claimedMime === "image/avif") {
    const brand = buffer.toString("ascii", 4, 12);
    return brand.includes("avif") || brand.includes("avis");
  }

  return false;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  // 1. Strict server-side admin identity verification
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

    // 4. Validate binary magic bytes for deep security
    if (!validateMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        {
          error:
            "File header verification failed. The uploaded file does not match a valid image structure.",
        },
        { status: 400 }
      );
    }

    // 5. Generate sanitized storage path in dedicated categories/ prefix
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueId = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const storagePath = `categories/${uniqueId}-${safeName}`;

    // 6. Upload via authenticated Supabase server client
    const supabase = await createAdminServerClient();
    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from("product-images")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr || !uploadData) {
      console.error("Category storage upload error:", uploadErr);
      return NextResponse.json(
        { error: uploadErr?.message || "Failed to upload image to storage." },
        { status: 500 }
      );
    }

    // 7. Obtain public CDN URL
    const { data: pubData } = supabase.storage
      .from("product-images")
      .getPublicUrl(uploadData.path);

    return NextResponse.json({
      success: true,
      url: pubData.publicUrl,
      path: uploadData.path,
    });
  } catch (err) {
    console.error("Category upload handler exception:", err);
    return NextResponse.json(
      { error: "Internal server error during image upload." },
      { status: 500 }
    );
  }
}
