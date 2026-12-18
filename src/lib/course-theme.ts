/**
 * Визуальные параметры курса.
 *
 * В API у курса нет изображения — только nameEN. Поэтому картинка и цвет
 * баннера выбираются по nameEN; для неизвестного курса берётся нейтральный вид.
 */
export type CourseTheme = {
  image: string;
  color: string;
};

const themes: Record<string, CourseTheme> = {
  Yoga: {
    image: "/images/course-yoga.jpg",
    color: "#ffc700",
  },
  Stretching: {
    image: "/images/course-stretching.jpg",
    color: "#00c1ff",
  },
  Fitness: {
    image: "/images/course-fitness.jpg",
    color: "#f7a600",
  },
  StepAirobic: {
    image: "/images/course-step.jpg",
    color: "#ff7a00",
  },
  BodyFlex: {
    image: "/images/course-bodyflex.jpg",
    color: "#9c27ff",
  },
};

const fallback: CourseTheme = {
  image: "/images/course-yoga.jpg",
  color: "#bcec30",
};

export function courseTheme(nameEN: string): CourseTheme {
  return themes[nameEN] ?? fallback;
}
