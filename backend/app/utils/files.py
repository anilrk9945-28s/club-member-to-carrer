import os
import uuid
from werkzeug.utils import secure_filename

ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png"}

# Magic byte prefixes for basic file signature verification
_MAGIC_PREFIXES = {
    "pdf": (b"%PDF-",),
    "png": (b"\x89PNG\r\n\x1a\n",),
    "jpg": (b"\xff\xd8\xff",),
    "jpeg": (b"\xff\xd8\xff",),
}


def allowed_certificate_file(filename: str) -> str | None:
    if not filename or "." not in filename:
        return None
    ext = filename.rsplit(".", 1)[1].lower()
    if ext in ALLOWED_EXTENSIONS:
        return ext
    return None


def verify_magic_bytes(file_storage, ext: str) -> bool:
    stream = file_storage.stream
    pos = stream.tell()
    header = stream.read(16)
    stream.seek(pos)
    prefixes = _MAGIC_PREFIXES.get(ext, ())
    return any(header.startswith(prefix) for prefix in prefixes)


def save_certificate_file(file_storage, upload_folder: str) -> tuple[str, str, int, str]:
    os.makedirs(upload_folder, exist_ok=True)
    safe_original = secure_filename(file_storage.filename or "certificate")
    ext = allowed_certificate_file(safe_original)
    if not ext:
        raise ValueError("Unsupported file extension. Allowed: PDF, JPG, JPEG, PNG.")
    if not verify_magic_bytes(file_storage, ext):
        raise ValueError("File contents do not match the declared file type.")

    unique_name = f"{uuid.uuid4().hex}_{safe_original}"
    full_path = os.path.join(upload_folder, unique_name)
    file_storage.save(full_path)
    size_bytes = os.path.getsize(full_path)
    mime_type = file_storage.mimetype or (
        "application/pdf" if ext == "pdf" else f"image/{'jpeg' if ext == 'jpg' else ext}"
    )
    return unique_name, safe_original, size_bytes, mime_type
