import { MODULE_0 } from './module0';
import { MODULE_1 } from './module1';
import { MODULE_2 } from './module2';
import { MODULE_3 } from './module3';
import { MODULE_4 } from './module4';
import { MODULE_5 } from './module5';
import { MODULE_6 } from './module6';
import { MODULE_7 } from './module7';
import { MODULE_8 } from './module8';
import { MODULE_9 } from './module9';
import { MODULE_10 } from './module10';
import { Lesson, PythonModule } from '@/src/types/curriculum';

export const MODULES: PythonModule[] = [
  MODULE_0,
  MODULE_1,
  MODULE_2,
  MODULE_3,
  MODULE_4,
  MODULE_5,
  MODULE_6,
  MODULE_7,
  MODULE_8,
  MODULE_9,
  MODULE_10,
];

export const ALL_LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);

export function getModuleById(moduleId?: string): PythonModule | undefined {
  if (!moduleId) return undefined;
  return MODULES.find((m) => m.id === moduleId || m.slug === moduleId || String(m.number) === moduleId);
}

export function getLessonById(moduleId?: string, lessonId?: string): { module: PythonModule; lesson: Lesson } | undefined {
  const mod = getModuleById(moduleId);
  if (!mod) return undefined;
  if (!lessonId) {
    return { module: mod, lesson: mod.lessons[0] };
  }
  const lesson = mod.lessons.find((l) => l.id === lessonId) || mod.lessons[0];
  return { module: mod, lesson };
}
