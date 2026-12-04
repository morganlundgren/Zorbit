import { useState } from "react"
import { Scale } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function QuestionImage({ question }) {
  const [failed, setFailed] = useState(false)
  const imageUrl = question.imagePath
    ? supabase.storage.from("question-images").getPublicUrl(question.imagePath).data.publicUrl
    : null

  if (!imageUrl || failed) {
    return <Scale aria-hidden className="mt-auto size-24 self-start pt-6 text-indigo-200/60 sm:size-32" strokeWidth={1.25} />
  }

  return <img src={imageUrl} alt={question.altText || ""} onError={() => setFailed(true)} className="mt-auto max-h-48 max-w-full self-start object-contain pt-6" />
}
