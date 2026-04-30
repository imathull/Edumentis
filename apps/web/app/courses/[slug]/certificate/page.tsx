import { auth } from "@clerk/nextjs/server";
import { prisma } from "@repo/db";
import { notFound, redirect } from "next/navigation";
import { CertificateClient } from "./CertificateClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CertificatePage({ params }: PageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { slug } = await params;

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { clerkId: userId },
  });

  if (!user) {
    redirect("/sign-in");
  }

  // Get course
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: true,
    },
  });

  if (!course) {
    notFound();
  }

  // Get user progress with certificate
  const progress = await prisma.userCourseProgress.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  if (!progress || !progress.certificateUrl || !progress.isCompleted) {
    redirect(`/courses/${slug}/learn`);
  }

  // Extract certificate ID from URL (if stored as data URL)
  let certificateId = "N/A";
  if (progress.certificateUrl.includes("CERT-")) {
    // Try to extract from data URL or regular URL
    const match = progress.certificateUrl.match(/CERT-\d+-[A-Z0-9]+/);
    if (match) {
      certificateId = match[0];
    }
  }

  return (
    <CertificateClient
      studentName={user.name || user.email}
      courseName={course.title}
      courseSlug={course.slug}
      instructorName={course.instructor.name || "Course Instructor"}
      completionDate={
        progress.completedAt?.toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }) || "N/A"
      }
      certificateId={certificateId}
      certificateUrl={progress.certificateUrl}
    />
  );
}
