import { Bug, Egg, Fish, Landmark, Satellite } from "lucide-react"

// Platshållarfrågor tills den riktiga frågelistan finns. Alla frågor handlar om vikt.
// Svaren är ungefärliga värden och ska kontrolleras mot en källa innan de används på riktigt.
export const QUESTIONS = [
  {
    id: "ant",
    title: "Weight of an ant",
    question: "How much does a single worker ant weigh?",
    unit: "mg",
    answer: 3,
    icon: Bug,
  },
  {
    id: "egg",
    title: "Weight of an egg",
    question: "How much does a large chicken egg weigh, shell included?",
    unit: "g",
    answer: 60,
    icon: Egg,
  },
  {
    id: "blue-whale",
    title: "Weight of a blue whale",
    question: "How much does an adult blue whale weigh?",
    unit: "kg",
    answer: 150000,
    icon: Fish,
  },
  {
    id: "iss",
    title: "Weight of the ISS",
    question: "How much does the International Space Station weigh?",
    unit: "kg",
    answer: 420000,
    icon: Satellite,
  },
  {
    id: "eiffel",
    title: "Weight of the Eiffel Tower",
    question: "How much does the Eiffel Tower weigh in total?",
    unit: "tonnes",
    answer: 10100,
    icon: Landmark,
  },
]
