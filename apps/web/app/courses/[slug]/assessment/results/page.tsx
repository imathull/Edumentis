"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Button } from "@repo/ui/components/button";
import { Badge } from "@repo/ui/components/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Trophy,
  AlertCircle,
  Download,
} from "lucide-react";

interface AssessmentResult {
  attemptId: string;
  status: "PENDING" | "GRADING" | "PASSED" | "FAILED";
  mcqScore: number;
  mcqTotalPoints: number;
  mcqPercentage: number;
  needsManualReview: boolean;
  courseName: string;
  courseSlug: string;
  passingScore: number;
}

export default function AssessmentResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const noAttempts = searchParams.get("noAttempts") === "true";

  useEffect(() => {
    if (noAttempts) return;

    // Get result from sessionStorage
    const storedResult = sessionStorage.getItem("assessmentResult");
    if (storedResult) {
      const parsed = JSON.parse(storedResult);
      setResult(parsed);

      // Clear from storage
      sessionStorage.removeItem("assessmentResult");

      // Fire confetti if passed
      if (parsed.status === "PASSED") {
        fireConfetti();
      }
    } else {
      // No result, redirect back
      router.push("/courses");
    }
  }, [router, noAttempts]);

  const fireConfetti = () => {
    const duration = 3000;
    const particleCount = 150;

    // Center burst
    confetti({
      particleCount,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#4f46e5", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"],
    });

    // Continuous celebration
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#4f46e5", "#10b981", "#f59e0b"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#4f46e5", "#10b981", "#f59e0b"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  };

  if (noAttempts) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white py-12 px-4">
        <div className="max-w-lg mx-auto text-center">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600">
              <XCircle className="h-8 w-8" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-text-primary mb-2">
            No Attempts Remaining
          </h1>
          <p className="text-text-secondary mb-8">
            You've used all available attempts for this assessment. Please
            contact your instructor for assistance.
          </p>

          <Link href="/courses">
            <Button size="lg">Back to Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-zinc-400">Loading results...</div>
      </div>
    );
  }

  const getStatusDisplay = () => {
    if (result.status === "PASSED") {
      return {
        title: "Congratulations! 🎉",
        subtitle: "You've successfully passed the final assessment!",
        icon: Trophy,
        iconBg: "bg-success-100",
        iconColor: "text-success-600",
        badgeVariant: "success" as const,
      };
    }

    if (result.status === "GRADING") {
      return {
        title: "Assessment Submitted",
        subtitle: "Your answers are being reviewed by the instructor.",
        icon: Clock,
        iconBg: "bg-warning-100",
        iconColor: "text-warning-600",
        badgeVariant: "warning" as const,
      };
    }

    if (result.status === "FAILED") {
      return {
        title: "Keep Practicing",
        subtitle: "Don't give up! Review the material and try again.",
        icon: AlertCircle,
        iconBg: "bg-red-100",
        iconColor: "text-red-600",
        badgeVariant: "error" as const,
      };
    }

    return {
      title: "Assessment Complete",
      subtitle: "Your submission has been received.",
      icon: CheckCircle2,
      iconBg: "bg-zinc-100",
      iconColor: "text-zinc-600",
      badgeVariant: "secondary" as const,
    };
  };

  const display = getStatusDisplay();
  const Icon = display.icon;

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Status icon */}
        <div className="text-center mb-8">
          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${display.iconBg} ${display.iconColor} mb-4`}
          >
            <Icon className="h-10 w-10" />
          </div>
          <h1 className="text-4xl font-bold text-text-primary mb-2">
            {display.title}
          </h1>
          <p className="text-text-secondary text-lg">{display.subtitle}</p>
        </div>

        {/* Score card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Assessment Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Status</span>
              <Badge variant={display.badgeVariant}>
                {result.status.replace("_", " ")}
              </Badge>
            </div>

            {/* MCQ Score */}
            {result.mcqTotalPoints > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">
                    Multiple Choice Score
                  </span>
                  <span className="font-semibold">
                    {result.mcqScore} / {result.mcqTotalPoints} points
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Percentage</span>
                  <span className="font-semibold text-2xl">
                    {result.mcqPercentage}%
                  </span>
                </div>
              </>
            )}

            {/* Passing score */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">
                  Passing score required
                </span>
                <span className="font-medium">{result.passingScore}%</span>
              </div>
            </div>

            {/* Manual review notice */}
            {result.needsManualReview && (
              <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-warning-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-warning-900 text-sm mb-1">
                      Pending Manual Review
                    </p>
                    <p className="text-xs text-warning-700">
                      Some questions require manual grading. You'll be notified
                      once your instructor completes the review.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          {result.status === "PASSED" && (
            <Link href={`/courses/${result.courseSlug}/certificate`}>
              <Button size="lg" className="w-full">
                <Download className="mr-2 h-5 w-5" />
                View & Download Certificate
              </Button>
            </Link>
          )}

          {result.status === "FAILED" && (
            <Link href={`/courses/${result.courseSlug}/assessment`}>
              <Button size="lg" className="w-full">
                Retry Assessment
              </Button>
            </Link>
          )}

          <Link href={`/courses/${result.courseSlug}/learn`}>
            <Button variant="secondary" size="lg" className="w-full">
              Back to Course
            </Button>
          </Link>

          <Link href="/courses">
            <Button variant="secondary" size="lg" className="w-full">
              All Courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
