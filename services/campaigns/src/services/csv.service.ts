import { parse } from 'csv-parse/sync';
import type { ColumnMapping, ColumnMappingTarget, CsvUploadResult } from '@repo/contracts';

export interface CsvCompanyRow {
  companyName: string;
  website: string;
  industry: string | null;
  recipientName: string | null;
  recipientEmail: string | null;
  linkedinUrl: string | null;
}

const FIELD_DETECTORS: { target: 'company_name' | 'website' | 'industry' | 'recipient_name' | 'email' | 'linkedin'; test: RegExp }[] = [
  { target: 'company_name', test: /^(company|company_name|companyname|organization|organisation|name)$/i },
  { target: 'website', test: /^(website|site|url|domain|web site|company_website|website_url|homepage)$/i },
  { target: 'industry', test: /^industry$/i },
  { target: 'recipient_name', test: /^(recipient|recipient_name|contact|contact_name|first_name|receiver)$/i },
  { target: 'email', test: /^(email|recipient_email|contact_email|email_address|company_email|receiver_email)$/i },
  { target: 'linkedin', test: /^(linkedin|linkedin_url|linkedin_company_url|linkedin_profile)$/i },
];

function detectField(header: string): ColumnMappingTarget {
  const cleaned = header.trim();
  for (const { target, test } of FIELD_DETECTORS) {
    if (test.test(cleaned)) return target;
  }
  return 'ignore';
}

function toCompanyUrl(value: string): string {
  const v = value.trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

export function parseCsvBuffer(buffer: Buffer, fileName: string): { result: CsvUploadResult; companies: CsvCompanyRow[] } {
  const raw = buffer.toString('utf8');
  if (!raw.trim()) {
    throw new Error('CSV file is empty');
  }

  let rows: Record<string, string>[];
  try {
    rows = parse(raw, { columns: true, skip_empty_lines: true, relax_column_count: true, trim: true }) as Record<string, string>[];
  } catch {
    throw new Error('Could not parse CSV — malformed file');
  }

  const headers = rows.length > 0 ? Object.keys(rows[0] ?? {}) : [];
  const columnMapping: ColumnMapping[] = headers.map((h) => ({ csvColumn: h, targetField: detectField(h) }));

  const byTarget = new Map<ColumnMappingTarget, { index: number; header: string }>();
  columnMapping.forEach((m, index) => {
    if (m.targetField !== 'ignore' && !byTarget.has(m.targetField)) {
      byTarget.set(m.targetField, { index, header: m.csvColumn });
    }
  });

  const get = (column: { index: number; header: string }, row: Record<string, string>): string => {
    return (row[column.header] ?? Object.values(row)[column.index] ?? '').trim();
  };

  const columns = headers.map((h) => ({ name: h, sample: (rows[0]?.[h] ?? '').slice(0, 40) }));
  const preview = rows.slice(0, 5) as Record<string, string>[];
  const seen = new Set<string>();
  const companies: CsvCompanyRow[] = [];
  let invalidRows = 0;

  for (const row of rows) {
    const name = byTarget.get('company_name') ? get(byTarget.get('company_name')!, row) : '';
    const website = byTarget.get('website') ? toCompanyUrl(get(byTarget.get('website')!, row)) : '';
    const email = byTarget.get('email') ? get(byTarget.get('email')!, row) : '';

    if (!name || !website) {
      invalidRows += 1;
      continue;
    }

    const dedupeKey = `${website.replace(/^https?:\/\//i, '').replace(/\/$/i, '')}|${name.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    companies.push({
      companyName: name,
      website,
      industry: byTarget.get('industry') ? get(byTarget.get('industry')!, row) || null : null,
      recipientName: byTarget.get('recipient_name') ? get(byTarget.get('recipient_name')!, row) || null : null,
      recipientEmail: email || null,
      linkedinUrl: byTarget.get('linkedin') ? get(byTarget.get('linkedin')!, row) || null : null,
    });
  }

  const totalRows = rows.length;
  const duplicates = Math.max(0, totalRows - invalidRows - companies.length);

  return {
    result: {
      fileId: '',
      fileName,
      totalRows,
      validRows: companies.length,
      invalidRows,
      duplicates,
      columns,
      preview,
      columnMapping,
    },
    companies,
  };
}