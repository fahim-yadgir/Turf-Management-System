import { useState } from "react";
import { toast } from "sonner";

// Keeps the picture as a data URL until the backend can store files.
export default function ImageInput({ name, label, value = "" }: { name: string; label: string; value?: string }) {
  const [image, setImage] = useState(value);

  function pick(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 1_000_000) return void toast.error("Choose an image under 1 MB");
    const reader = new FileReader();
    reader.onload = () => { setImage(String(reader.result)); toast.success("Image added. Press Save to keep it."); };
    reader.readAsDataURL(file);
  }

  return (
    <div className="text-sm font-medium">
      <label className="block">{label}
        <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} className="mt-1 block w-full text-xs" />
      </label>
      <input type="hidden" name={name} value={image} />
      {image && (
        <>
          <img src={image} alt={`${label} preview`} className="mt-2 h-24 rounded-lg border border-border object-cover" />
          <button type="button" className="min-h-11 text-destructive" onClick={() => setImage("")}>Remove</button>
        </>
      )}
    </div>
  );
}