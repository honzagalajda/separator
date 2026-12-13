import { describe, expect, test } from "vitest";
import { signUpSchema } from "./sign-in";

const email = "jan@example.com";
const agreeToTerms = true;

describe("signUpSchema password", () => {
  test("accepts an uppercase letter, a number and a special character", () => {
    expect(
      signUpSchema.safeParse({ email, password: "Separ8te!", agreeToTerms })
        .success,
    ).toBe(true);
  });

  test.each([
    ["Sh0rt", "Use at least 6 characters."],
    ["separ8te!", "Add an uppercase letter."],
    ["Separate!", "Add a number."],
    ["Separ8te", "Add a special character, like ! or #."],
  ])("rejects %j", (password, message) => {
    const result = signUpSchema.safeParse({ email, password, agreeToTerms });
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});

test.each([false, undefined])(
  "signUpSchema rejects agreeToTerms %s",
  (agree) => {
    const result = signUpSchema.safeParse({
      email,
      password: "Separ8te!",
      agreeToTerms: agree,
    });
    expect(result.error?.issues[0]?.message).toBe(
      "Agree to the Terms of Service to create an account.",
    );
  },
);
