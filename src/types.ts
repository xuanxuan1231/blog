export interface HeadProps {
  title: string;
  description: string;
  image?: string;
  /** Open Graph type, e.g. "website" or "article" */
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: Date | string;
  modifiedTime?: Date | string;
  tags?: string[];
  section?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export interface ToolLogoVariant {
  light?: string;
  dark?: string;
}

export type ToolLogoSource = string | ToolLogoVariant;
