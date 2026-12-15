import { WorkoutScreen } from "@/components/WorkoutScreen";

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string; workoutId: string }>;
}) {
  // Имена совпадают с сегментами маршрута: [id] — курс, [workoutId] — урок.
  const { id, workoutId } = await params;
  return <WorkoutScreen courseId={id} workoutId={workoutId} />;
}
