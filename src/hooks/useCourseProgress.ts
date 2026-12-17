import { useEffect, useState } from 'react';

type Course = 'frontend' | 'backend';
type Progress = Record<Course, string[]>;

export function useCourseProgress() {
  const [progress, setProgress] = useState<Progress>({ frontend: [], backend: [] });
  const [progressError, setProgressError] = useState('');

  useEffect(() => {
    let ongoing = true;
    fetch('/api/progress').then(async result => {
      if (!result.ok) throw new Error((await result.json()).error);
      const values: Progress = await result.json();
      if (ongoing) setProgress(previous => ({
        frontend: [...new Set([...previous.frontend, ...values.frontend])],
        backend: [...new Set([...previous.backend, ...values.backend])],
      }));
    }).catch(() => { if (ongoing) setProgressError('Could not load course progress.'); });
    return () => { ongoing = false; };
  }, []);

  async function completeLesson(course: Course, lesson: string) {
    setProgressError('');
    try {
      const result = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, lesson }),
      });
      if (!result.ok) throw new Error((await result.json()).error);
      const values: Progress = await result.json();
      setProgress(previous => ({
        frontend: [...new Set([...previous.frontend, ...values.frontend])],
        backend: [...new Set([...previous.backend, ...values.backend])],
      }));
    } catch (error) {
      setProgressError(error instanceof Error ? error.message : 'Could not save course progress.');
    }
  }

  return { progress, progressError, completeLesson };
}
