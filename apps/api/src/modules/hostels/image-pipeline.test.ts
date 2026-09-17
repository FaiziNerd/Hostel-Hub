import { describe, expect, it } from "vitest";
import { prepareHostelImage, sniffImageMime } from "./image-pipeline.js";

function jpegWithPayload(extra: string) {
  return Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(extra)]);
}

describe("image pipeline", () => {
  it("sniffs jpeg png and webp", () => {
    expect(sniffImageMime(Buffer.from([0xff, 0xd8, 0xff]))).toBe("image/jpeg");
    expect(sniffImageMime(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe("image/png");
    expect(sniffImageMime(Buffer.from("RIFF"))).toBe("image/webp");
    expect(sniffImageMime(Buffer.from("GIF89a"))).toBeNull();
  });

  it("rejects script payloads even with jpeg magic", async () => {
    const file = {
      buffer: jpegWithPayload("<script>alert(1)</script>"),
      originalname: "x.jpg",
      mimetype: "image/jpeg",
    } as Express.Multer.File;
    await expect(prepareHostelImage(file)).rejects.toMatchObject({
      code: "UNSAFE_IMAGE",
    });
  });
});
