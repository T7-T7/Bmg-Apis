export type LensImage = Readonly<{
  buffer: Buffer;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
}>;
export function decodeLensImage(input: string): LensImage;
export function createLensSignature(secret: string, time: string, device: string): string;
export function analyzeLensImage(image: LensImage, userPrompt?: string): Promise<string>;
