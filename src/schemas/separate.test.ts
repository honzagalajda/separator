import { describe, expect, test } from "vitest";
import {
  fromSeparateParams,
  isValidYoutubeUrl,
  type SeparateInput,
  toSeparateParams,
} from "./separate";

describe("separate params", () => {
  test("round-trips the options", () => {
    const input: SeparateInput = {
      youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42",
      stems: ["vocals", "drums"],
    };
    expect(fromSeparateParams(toSeparateParams(input))).toEqual(input);
  });

  test.each([
    "",
    "stems=vocals",
    "youtube_url=https://youtu.be/dQw4w9WgXcQ",
    "youtube_url=https://vimeo.com/76979871&stems=vocals",
    "youtube_url=https://youtu.be/dQw4w9WgXcQ&stems=vocals,kazoo",
  ])("ignores %j", (search) => {
    expect(fromSeparateParams(new URLSearchParams(search))).toBeUndefined();
  });
});

describe("isValidYoutubeUrl", () => {
  test.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=dQw4w9WgXcQ",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://music.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
  ])("accepts %s", (url) => {
    expect(isValidYoutubeUrl(url)).toBe(true);
  });

  test.each([
    "",
    "not a link",
    "www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://vimeo.com/76979871",
    "https://youtube.com.example.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.co.uk/watch?v=dQw4w9WgXcQ",
    "ftp://youtube.com/watch?v=dQw4w9WgXcQ",
  ])("rejects %j", (url) => {
    expect(isValidYoutubeUrl(url)).toBe(false);
  });
});
