import { Bug, Fish, Landmark, Moon, Mountain } from "lucide-react"

// Platshållarfrågor tills den riktiga frågelistan finns.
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
    id: "everest",
    title: "Height of Everest",
    question: "How tall is Mount Everest above sea level?",
    unit: "m",
    answer: 8849,
    icon: Mountain,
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
    id: "moon",
    title: "Distance to the Moon",
    question: "How far is it from the Earth to the Moon on average?",
    unit: "km",
    answer: 384400,
    icon: Moon,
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
