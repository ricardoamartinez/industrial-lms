import type { Course, Lesson } from "./types";
import { mockCourses } from "./mockData";
import { getOpenEdxBaseUrl, openedxFetch } from "./openedx";

const MODE = (process.env.ILMS_DATA_MODE ?? "mock").toLowerCase();

export async function getCourses(): Promise<Course[]> {
  if (MODE !== "openedx") return mockCourses;
  return await getCoursesFromOpenEdx();
}

export async function getCourse(courseId: string): Promise<Course | null> {
  if (MODE !== "openedx") {
    const courses = await getCourses();
    return courses.find((c) => c.id === courseId) ?? null;
  }
  return await getCourseFromOpenEdx(courseId);
}

export async function getLesson(
  courseId: string,
  lessonId: string,
): Promise<{ course: Course; lesson: Lesson } | null> {
  if (MODE !== "openedx") {
    const course = await getCourse(courseId);
    if (!course) return null;
    const lesson = course.lessons.find((l) => l.id === lessonId);
    if (!lesson) return null;
    return { course, lesson };
  }

  return await getLessonFromOpenEdx(courseId, lessonId);
}

type CourseBlocksResponse = {
  root: string;
  blocks: Record<
    string,
    {
      id: string;
      block_type?: string;
      type?: string;
      display_name?: string;
      children?: string[];
      lms_web_url?: string;
      student_view_url?: string;
      web_url?: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [key: string]: any;
    }
  >;
};

function asArray<T>(val: T[] | undefined | null): T[] {
  return Array.isArray(val) ? val : [];
}

function normalizeOrgFromCourseId(courseId: string): string {
  // Handles course-v1:ORG+NUM+RUN
  const match = courseId.match(/^course-v1:([^+]+)\+/);
  if (match?.[1]) return match[1];
  // Fallback for old-style org/course/run
  const parts = courseId.split("/");
  return parts[0] ?? "Open edX";
}

function toAbsoluteOpenEdxUrl(maybeUrl: string | undefined): string | undefined {
  if (!maybeUrl) return undefined;
  try {
    return new URL(maybeUrl, getOpenEdxBaseUrl()).toString();
  } catch {
    return undefined;
  }
}

async function getEnrolledCourseIds(): Promise<string[]> {
  const endpoints = [
    "/api/enrollment/v1/enrollment",
    "/api/enrollment/v1/enrollments",
  ];

  for (const endpoint of endpoints) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data = await openedxFetch<any>(endpoint);
      const rows = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
      const ids = rows
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((row: any) => row?.course_id ?? row?.course_details?.course_id)
        .filter((v: unknown): v is string => typeof v === "string" && v.length > 0);
      if (ids.length) return Array.from(new Set(ids));
    } catch {
      // Try next endpoint
    }
  }

  const configured = process.env.ILMS_OPENEDX_COURSE_IDS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (configured?.length) return configured;

  return [];
}

async function getCourseTitleAndDescription(courseId: string): Promise<{
  title: string;
  description: string;
  org: string;
}> {
  // Try the Courses API first (if enabled).
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await openedxFetch<any>(
      `/api/courses/v1/courses/${encodeURIComponent(courseId)}/`,
    );
    const title =
      String(data?.name ?? data?.display_name ?? data?.title ?? courseId);
    const description = String(
      data?.short_description ?? data?.description ?? data?.overview ?? "",
    );
    const org = String(data?.org ?? normalizeOrgFromCourseId(courseId));
    return { title, description, org };
  } catch {
    // ignore
  }

  return {
    title: courseId,
    description: "",
    org: normalizeOrgFromCourseId(courseId),
  };
}

async function getCourseLessonsFromBlocks(courseId: string): Promise<Lesson[]> {
  const qs = new URLSearchParams();
  qs.set("course_id", courseId);
  // We need: course→chapter→sequential→vertical→component
  qs.set("depth", "5");
  qs.set(
    "requested_fields",
    [
      "children",
      "display_name",
      "block_type",
      "type",
      "lms_web_url",
      "student_view_url",
      "web_url",
    ].join(","),
  );

  const resp = await openedxFetch<CourseBlocksResponse>(
    `/api/courses/v1/blocks/?${qs.toString()}`,
  );

  const blocks = resp.blocks ?? {};

  const orderedVerticalIds: string[] = [];
  const visited = new Set<string>();

  function walk(blockId: string) {
    if (visited.has(blockId)) return;
    visited.add(blockId);
    const block = blocks[blockId];
    if (!block) return;

    const blockType = String(block.block_type ?? block.type ?? "");
    if (blockType === "vertical") {
      orderedVerticalIds.push(blockId);
      return;
    }

    for (const childId of asArray(block.children)) {
      walk(childId);
    }
  }

  walk(resp.root);

  return orderedVerticalIds.map((vid) => {
    const v = blocks[vid];
    const title = String(v?.display_name ?? "Unit");
    const childTypes = asArray(v?.children).map(
      (cid) => String(blocks[cid]?.block_type ?? blocks[cid]?.type ?? ""),
    );
    const hasVideo = childTypes.includes("video");
    const hasScorm = childTypes.includes("scorm") || childTypes.includes("ScormXBlock");

    const playbackUrl =
      toAbsoluteOpenEdxUrl(v?.lms_web_url) ??
      toAbsoluteOpenEdxUrl(v?.student_view_url) ??
      toAbsoluteOpenEdxUrl(v?.web_url);

    return {
      id: vid,
      title,
      type: hasScorm ? "scorm" : hasVideo ? "video" : "procedure",
      playbackUrl,
    } satisfies Lesson;
  });
}

async function getCoursesFromOpenEdx(): Promise<Course[]> {
  const courseIds = await getEnrolledCourseIds();
  if (!courseIds.length) return [];

  return await Promise.all(
    courseIds.map(async (courseId) => {
      const meta = await getCourseTitleAndDescription(courseId);
      const lessons = await getCourseLessonsFromBlocks(courseId);
      return {
        id: courseId,
        title: meta.title,
        org: meta.org,
        description: meta.description || "Open edX course",
        lessons,
      } satisfies Course;
    }),
  );
}

async function getCourseFromOpenEdx(courseId: string): Promise<Course | null> {
  const meta = await getCourseTitleAndDescription(courseId);
  const lessons = await getCourseLessonsFromBlocks(courseId);
  return {
    id: courseId,
    title: meta.title,
    org: meta.org,
    description: meta.description || "Open edX course",
    lessons,
  };
}

async function getLessonFromOpenEdx(
  courseId: string,
  lessonId: string,
): Promise<{ course: Course; lesson: Lesson } | null> {
  const course = await getCourseFromOpenEdx(courseId);
  if (!course) return null;
  const lesson = course.lessons.find((l) => l.id === lessonId) ?? null;
  if (!lesson) return null;
  return { course, lesson };
}


