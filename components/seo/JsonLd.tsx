export interface JsonLdThing {
  '@context': 'https://schema.org';
  '@type': string;
  [key: string]: unknown;
}

export function JsonLd({ data }: { data: JsonLdThing | JsonLdThing[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
