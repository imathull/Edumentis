"use client";

import { Card } from "@repo/ui/components/card";
import { Label } from "@repo/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@repo/ui/components/radio-group";
import { Textarea } from "@repo/ui/components/textarea";
import { CodeEditor } from "./CodeEditor";
import { FileUpload } from "./FileUpload";

type QuestionType = "MULTIPLE_CHOICE" | "TEXT" | "CODE" | "FILE_UPLOAD";

interface Question {
  id: string;
  questionType: QuestionType;
  questionText: string;
  points: number;
  options: { id: string; text: string }[];
  starterCode?: string;
  maxLength?: number;
}

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  answer: string | string[] | undefined;
  onAnswerChange: (answer: string | string[]) => void;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  answer,
  onAnswerChange,
}: QuestionCardProps) {
  return (
    <div className="max-w-3xl mx-auto">
      <Card className="p-8 border-border bg-white">
        {/* Question header */}
        <div className="mb-6">
          <p className="text-sm text-text-secondary mb-2">
            Question {questionNumber} of {totalQuestions}
          </p>
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            {question.questionText}
          </h2>
          <p className="text-sm text-text-secondary">
            {question.points} {question.points === 1 ? "point" : "points"}
          </p>
        </div>

        {/* Answer input based on question type */}
        {question.questionType === "MULTIPLE_CHOICE" && (
          <RadioGroup
            value={Array.isArray(answer) ? answer[0] : answer || ""}
            onValueChange={(value) => onAnswerChange([value])}
          >
            <div className="space-y-3">
              {question.options.map((option) => (
                <div
                  key={option.id}
                  className="flex items-start space-x-3 p-4 rounded-lg border border-border hover:bg-zinc-50 cursor-pointer transition-colors"
                >
                  <RadioGroupItem value={option.id} id={option.id} />
                  <Label
                    htmlFor={option.id}
                    className="flex-1 cursor-pointer font-normal text-base"
                  >
                    {option.text}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        )}

        {question.questionType === "TEXT" && (
          <div>
            <Textarea
              value={typeof answer === "string" ? answer : ""}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                onAnswerChange(e.target.value)
              }
              placeholder="Type your answer here..."
              className="min-h-[200px] text-base"
              maxLength={question.maxLength}
            />
            {question.maxLength && (
              <p className="text-sm text-text-secondary mt-2">
                {typeof answer === "string" ? answer.length : 0} /{" "}
                {question.maxLength} characters
              </p>
            )}
          </div>
        )}

        {question.questionType === "CODE" && (
          <CodeEditor
            value={
              typeof answer === "string" ? answer : question.starterCode || ""
            }
            onChange={onAnswerChange}
          />
        )}

        {question.questionType === "FILE_UPLOAD" && (
          <FileUpload
            value={typeof answer === "string" ? answer : undefined}
            onChange={onAnswerChange}
          />
        )}
      </Card>
    </div>
  );
}
