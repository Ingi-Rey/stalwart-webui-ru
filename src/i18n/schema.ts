/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 *
 * Russian schema localization (fork addition).
 * Translates display-only strings coming from the server registry schema
 * (/api/schema) using src/i18n/schema.ru.json. Identifiers (viewName, type,
 * layout.name, field names) are never modified.
 */

import schemaRu from './schema.ru.json';

const DICT = schemaRu as Record<string, string>;

const DISPLAY_KEYS = new Set([
  'label',
  'title',
  'description',
  'subtitle',
  'placeholder',
  'help',
  'hint',
  'explanation',
  'singularName',
  'pluralName',
  'tooltip',
  'message',
]);

export function trSchema(text: string | null | undefined): string {
  if (!text) return text ?? '';
  return DICT[text] ?? text;
}

function localizeValue(value: unknown): unknown {
  if (typeof value === 'string') return trSchema(value);
  if (Array.isArray(value)) return value.map(localizeValue);
  if (value && typeof value === 'object') return localizeObject(value as Record<string, unknown>);
  return value;
}

function localizeObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string' && DISPLAY_KEYS.has(key)) {
      out[key] = trSchema(value);
    } else {
      out[key] = localizeValue(value);
    }
  }
  return out;
}

function localizeLayoutItems(items: unknown): unknown {
  if (!Array.isArray(items)) return items;
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const entry = item as Record<string, unknown>;
    const out: Record<string, unknown> = { ...entry };
    if (out.link && typeof out.link === 'object') {
      const link = out.link as Record<string, unknown>;
      out.link = { ...link, name: typeof link.name === 'string' ? trSchema(link.name) : link.name };
    }
    if (out.container && typeof out.container === 'object') {
      const container = out.container as Record<string, unknown>;
      out.container = {
        ...container,
        name: typeof container.name === 'string' ? trSchema(container.name) : container.name,
        items: localizeLayoutItems(container.items),
      };
    }
    if (out.type === 'link' && typeof out.name === 'string') {
      out.name = trSchema(out.name);
    }
    if (out.name !== undefined && out.type !== undefined && out.type !== 'link') {
      out.name = typeof out.name === 'string' ? trSchema(out.name) : out.name;
    }
    return out;
  });
}

export function localizeSchema<T>(schema: T): T {
  if (!schema || typeof schema !== 'object') return schema;
  const src = schema as Record<string, unknown>;
  const out: Record<string, unknown> = { ...src };
  for (const [key, value] of Object.entries(src)) {
    if (key === 'layouts' && Array.isArray(value)) {
      out.layouts = value.map((layout) => {
        if (!layout || typeof layout !== 'object') return layout;
        const entry = layout as Record<string, unknown>;
        return { ...entry, items: localizeLayoutItems(entry.items) };
      });
    } else if (key === 'enums' && value && typeof value === 'object') {
      const enums = value as Record<string, unknown>;
      const localized: Record<string, unknown> = {};
      for (const [name, variants] of Object.entries(enums)) {
        localized[name] = Array.isArray(variants)
          ? variants.map((variant) => {
              if (!variant || typeof variant !== 'object') return variant;
              const v = variant as Record<string, unknown>;
              return {
                ...v,
                ...(typeof v.label === 'string' ? { label: trSchema(v.label) } : {}),
                ...(typeof v.explanation === 'string' ? { explanation: trSchema(v.explanation) } : {}),
              };
            })
          : variants;
      }
      out.enums = localized;
    } else {
      out[key] = localizeValue(value);
    }
  }
  return out as T;
}
