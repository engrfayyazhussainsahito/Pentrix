import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

// Starlight requires course content in src/content/docs. Files starting with "_" are ignored.
// Chapter skeletons live in /templates (outside the collection).
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        chapterTitle: z.string().optional(),
        kind: z.enum(['overview', 'theory', 'lab', 'quiz', 'reading', 'tool']).optional(),
        difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
        minutes: z.number().optional(),
        // Theory pages list the lab ids (file slugs) that practise each concept.
        labs: z.array(z.string()).optional(),
      }),
    }),
  }),
};
