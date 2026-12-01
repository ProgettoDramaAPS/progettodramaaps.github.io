import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pagine = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pagine' }),
  schema: z.object({
    titolo: z.string(),
  }),
});

const eventi = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/eventi' }),
  schema: z.object({
    titolo: z.string(),
    data: z.coerce.date().optional(),
    orario: z.string().optional(),
    luogo: z.string().optional(),
    immagine: z.string().optional(),
    riassunto: z.string().optional(),
    prenotabile: z.boolean().optional().default(false),
    postiMax: z.number().int().positive().optional(),
    // Data e ora di chiusura delle prenotazioni, con fuso (es. 2026-10-31T18:30:00+01:00).
    // Se manca, le prenotazioni si chiudono quando il build trova la data dell'evento passata.
    chiusuraPrenotazioni: z.coerce.date().optional(),
    // Domande in più nel modulo di prenotazione, solo per questo evento.
    // "tesserato": Sei tesserato/a? Sì/No (obbligatoria)
    // "livelloGioco": livello di gioco principiante/medio/esperto (facoltativa)
    domandeExtra: z.array(z.enum(['tesserato', 'livelloGioco'])).optional().default([]),
    // Palette alternativa per la pagina del singolo evento (es. "esoterico": nero e oro).
    tema: z.enum(['esoterico']).optional(),
  }),
});

export const collections = { pagine, eventi };
