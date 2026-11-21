import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

// Content lives in /docs (not src/content/docs). Files starting with "_" are ignored. Chapter skeletons live in /templates.
export const collections = {
  docs: defineCollection({
    loader: glob({ base: './docs', pattern: '**/[^_]*.{md,mdx}' }),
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
