"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

type Question = { question: string; answer: string };

function QuestionRow({ question, answer }: Question) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();

  return (
    <details className="story-question" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        {question}
        <motion.span animate={{ rotate: open && !reduced ? 45 : 0 }} transition={{ duration: reduced ? 0 : 0.2 }}>
          <Plus size={19} aria-hidden />
        </motion.span>
      </summary>
      <p>{answer}</p>
    </details>
  );
}

export function StoryFaq({ items }: { items: readonly Question[] }) {
  return <div className="story-faq">{items.map((item) => <QuestionRow key={item.question} {...item} />)}</div>;
}
