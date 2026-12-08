import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Plus, Trash2 } from "@/components/icons";

export const blankQuestion = () => ({
  type: "multiple_choice",
  question: "",
  options: ["", "", "", ""],
  correct_index: 0,
  answer: "",
  explanation: "",
});

const typeItem = "h-7 px-2.5 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

export default function QuizEditor({ questions, onChange }) {
  const set = (i, q) => onChange(questions.map((x, xi) => (xi === i ? q : x)));

  const explanation = (q, i) => (
    <Textarea
      value={q.explanation}
      onChange={(e) => set(i, { ...q, explanation: e.target.value })}
      placeholder="Explanation shown after answering (optional)"
      rows={2}
    />
  );

  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <div key={i} className="space-y-2 rounded-xs border bg-background p-3">
          <div className="flex items-center gap-2">
            <Input
              value={q.question}
              onChange={(e) => set(i, { ...q, question: e.target.value })}
              placeholder={`Question ${i + 1}`}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onChange(questions.filter((_, xi) => xi !== i))}
              aria-label="Remove question"
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          <ToggleGroup
            type="single"
            variant="outline"
            value={q.type === "open_ended" ? "open_ended" : "multiple_choice"}
            onValueChange={(v) => v && set(i, { ...q, type: v })}
            className="justify-start"
          >
            <ToggleGroupItem value="multiple_choice" className={typeItem}>
              Multiple choice
            </ToggleGroupItem>
            <ToggleGroupItem value="open_ended" className={typeItem}>
              Open-ended
            </ToggleGroupItem>
          </ToggleGroup>
          {q.type === "open_ended" ? (
            <div className="space-y-2">
              <Textarea
                value={q.answer}
                onChange={(e) => set(i, { ...q, answer: e.target.value })}
                placeholder="Model answer (used to auto-grade learner responses with AI)"
                rows={2}
              />
              {explanation(q, i)}
            </div>
          ) : (
            <>
              <RadioGroup
                value={String(q.correct_index)}
                onValueChange={(v) => set(i, { ...q, correct_index: Number(v) })}
                aria-label="Correct answer"
              >
                {q.options.map((o, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <RadioGroupItem value={String(oi)} aria-label={`Option ${oi + 1} is correct`} />
                    <Input
                      value={o}
                      onChange={(e) =>
                        set(i, { ...q, options: q.options.map((x, xi) => (xi === oi ? e.target.value : x)) })
                      }
                      placeholder={`Option ${oi + 1}`}
                    />
                  </div>
                ))}
              </RadioGroup>
              {explanation(q, i)}
            </>
          )}
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => onChange([...questions, blankQuestion()])}>
        <Plus className="size-4" /> Add question
      </Button>
    </div>
  );
}
