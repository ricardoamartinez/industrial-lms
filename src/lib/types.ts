export type LessonType = "video" | "procedure" | "scorm";

export type Lesson = {
  id: string;
  title: string;
  type: LessonType;
  description?: string;
  durationMins?: number;
  tags?: string[];

  // video
  videoUrl?: string;

  // procedure
  checklist?: string[];

  // scorm (demo uses the xblock workbench URL)
  scormPreviewUrl?: string;

  /**
   * When sourcing content from Open edX, we typically link to (or embed) the LMS
   * courseware/unit URL instead of re-rendering blocks in this app.
   */
  playbackUrl?: string;
};

export type Course = {
  id: string;
  title: string;
  org: string;
  description: string;
  lessons: Lesson[];
};


