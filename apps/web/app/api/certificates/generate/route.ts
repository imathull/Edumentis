import { NextRequest, NextResponse } from "next/server";
import { prisma, AssessmentStatus } from "@repo/db";
import { renderToBuffer } from "@react-pdf/renderer";
import { CertificatePDF } from "../../../lib/certificate";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, courseId, attemptId } = body as {
      userId: string;
      courseId: string;
      attemptId: string;
    };

    if (!userId || !courseId || !attemptId) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      );
    }

    // Get course
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: true,
      },
    });

    if (!course) {
      return NextResponse.json(
        { success: false, error: "Course not found" },
        { status: 404 },
      );
    }

    // Get assessment attempt
    const attempt = await prisma.assessmentAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt || attempt.status !== AssessmentStatus.PASSED) {
      return NextResponse.json(
        { success: false, error: "Assessment not passed" },
        { status: 400 },
      );
    }

    // Check if certificate already exists
    const progress = await prisma.userCourseProgress.findUnique({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
    });

    if (progress?.certificateUrl) {
      return NextResponse.json({
        success: true,
        data: { certificateUrl: progress.certificateUrl },
      });
    }

    // Generate certificate ID
    const certificateId = `CERT-${Date.now()}-${userId.substring(0, 8).toUpperCase()}`;

    // Generate PDF
    const pdfComponent = CertificatePDF({
      studentName: user.name || user.email,
      courseName: course.title,
      completionDate: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      certificateId,
      instructorName: course.instructor.name || "Course Instructor",
    });

    const pdfBuffer = await renderToBuffer(pdfComponent);

    // For now, store as base64 data URL (in production, upload to R2/S3)
    const base64Pdf = pdfBuffer.toString("base64");
    const certificateUrl = `data:application/pdf;base64,${base64Pdf}`;

    // Update progress with certificate URL
    await prisma.userCourseProgress.update({
      where: {
        userId_courseId: {
          userId: user.id,
          courseId: course.id,
        },
      },
      data: {
        isCompleted: true,
        completedAt: new Date(),
        certificateUrl,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        certificateUrl,
        certificateId,
      },
    });
  } catch (error) {
    console.error("Error generating certificate:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate certificate" },
      { status: 500 },
    );
  }
}
