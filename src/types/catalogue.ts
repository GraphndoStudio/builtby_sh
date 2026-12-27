export type CatalogueFileKind = "pdf" | "image";

export interface CatalogueItem {
  id: string;
  slug?: string;
  title: string;
  subtitle: string;
  description: string;
  fileUrl: string;
  fileName: string;
  fileKind: CatalogueFileKind;
  fileSizeBytes: number;
  isPublic: boolean;
  allowDownload: boolean;
  updatedAt: string;
}

export interface CatalogueDatabase {
  activeId: string | null;
  items: CatalogueItem[];
}
