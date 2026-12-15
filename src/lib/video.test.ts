import { normalizeVideoUrl } from "@/lib/video";

describe("normalizeVideoUrl", () => {
  it("оставляет корректную embed-ссылку как есть", () => {
    expect(normalizeVideoUrl("https://www.youtube.com/embed/oqe98Dxivns")).toBe(
      "https://www.youtube.com/embed/oqe98Dxivns",
    );
  });

  it("чинит реальный битый формат из API: youtu.be/embed/<id>", () => {
    expect(normalizeVideoUrl("https://youtu.be/embed/UjVtcMD4On4")).toBe(
      "https://www.youtube.com/embed/UjVtcMD4On4",
    );
  });

  it("превращает короткую ссылку youtu.be/<id> в embed", () => {
    expect(normalizeVideoUrl("https://youtu.be/UjVtcMD4On4")).toBe(
      "https://www.youtube.com/embed/UjVtcMD4On4",
    );
  });

  it("превращает watch-ссылку в embed", () => {
    expect(normalizeVideoUrl("https://www.youtube.com/watch?v=oqe98Dxivns")).toBe(
      "https://www.youtube.com/embed/oqe98Dxivns",
    );
    expect(normalizeVideoUrl("https://www.youtube.com/watch?v=oqe98Dxivns&t=42s")).toBe(
      "https://www.youtube.com/embed/oqe98Dxivns",
    );
  });

  it("превращает shorts-ссылку в embed", () => {
    expect(normalizeVideoUrl("https://www.youtube.com/shorts/oqe98Dxivns")).toBe(
      "https://www.youtube.com/embed/oqe98Dxivns",
    );
  });

  it("не ломает не-YouTube ссылку", () => {
    expect(normalizeVideoUrl("https://example.com/video.mp4")).toBe(
      "https://example.com/video.mp4",
    );
  });

  it("обходит все 20 ссылок из данных API и не оставляет youtu.be", () => {
    const urls = [
      "https://www.youtube.com/embed/gJPs7b8SpVw",
      "https://www.youtube.com/embed/oK2mdodtPY4",
      "https://www.youtube.com/embed/PGAQfXIAY7k",
      "https://www.youtube.com/embed/zuBLSarZuyk",
      "https://www.youtube.com/embed/oqe98Dxivns",
      "https://www.youtube.com/embed/v-xTLFDhoD0",
      "https://www.youtube.com/embed/WxFz-4YsiEE",
      "https://www.youtube.com/embed/09uGkAEQuZI",
      "https://www.youtube.com/embed/MIvcMapie_A",
      "https://www.youtube.com/embed/3RPauxe4SeE",
      "https://www.youtube.com/embed/x6_8ZEYXPak",
      "https://youtu.be/embed/UjVtcMD4On4",
      "https://www.youtube.com/embed/gvL27uHhKz4",
      "https://www.youtube.com/embed/_78_OGLyy9Y",
      "https://www.youtube.com/embed/zxaoes0JQ5g",
      "https://www.youtube.com/embed/JTCaG3Y9xlM",
      "https://www.youtube.com/embed/HruMFn74NII",
      "https://www.youtube.com/embed/Ewm-Bfg5ncg",
      "https://www.youtube.com/embed/IISxKE3LGSE",
      "https://www.youtube.com/embed/HKB89EIJ2J0",
    ];

    const normalized = urls.map(normalizeVideoUrl);
    expect(normalized).toHaveLength(20);
    expect(normalized.every((u) => u.startsWith("https://www.youtube.com/embed/"))).toBe(true);
  });
});
