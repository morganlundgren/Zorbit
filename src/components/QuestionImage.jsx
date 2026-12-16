import { useState } from "react"
import { supabase } from "@/lib/supabase"

// Frågans bild från Supabase Storage. Saknas den eller inte går att ladda visas ingenting.
export default function QuestionImage({ question }) {
  const [failed, setFailed] = useState(false)
  const imageUrl = question.imagePath
    ? supabase.storage.from("question-images").getPublicUrl(question.imagePath).data.publicUrl
    : null

  if (!imageUrl || failed) {
    return null
  }

  return <img src={imageUrl} alt={question.altText || ""} onError={() => setFailed(true)} className="mt-auto max-h-48 max-w-full self-start object-contain pt-6" />
}
