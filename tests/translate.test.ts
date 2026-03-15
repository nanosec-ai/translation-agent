import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname2 = dirname(fileURLToPath(import.meta.url));

const { createMock } = vi.hoisted(() => {
  const createMock = vi.fn();
  return { createMock };
});

vi.mock("@anthropic-ai/sdk", () => {
  return {
    default: class Anthropic {
      messages = { create: createMock };
    },
  };
});

import { handleTranslate } from "../src/tools/translate.js";
import type { TranslateOutput } from "../src/types/index.js";

function loadFixture(name: string): string {
  return readFileSync(join(__dirname2, "fixtures", name), "utf-8");
}

function mockResponse(output: TranslateOutput) {
  createMock.mockResolvedValueOnce({
    content: [{ type: "text", text: JSON.stringify(output) }],
  });
}

describe("translate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("translates API docs to Spanish preserving technical terms", async () => {
    const fixture = loadFixture("api_docs_en.md");
    const expected: TranslateOutput = {
      translated_text: "## Autenticaci\u00f3n\n\nTodas las solicitudes a la API requieren un token Bearer v\u00e1lido en el encabezado `Authorization`. Para obtener un token, env\u00ede una solicitud `POST` a `/api/v2/auth/token` con su `client_id` y `client_secret` en un payload JSON.",
      source_language: "en",
      target_language: "es",
      terminology_notes: [
        "\"Bearer token\" kept as-is -- standard OAuth2 term used in Spanish technical docs",
        "\"payload\" kept as \"payload\" -- widely adopted anglicism in Spanish developer communities",
        "HTTP methods (POST, DELETE) and endpoint paths left untranslated",
      ],
      confidence: "high",
    };
    mockResponse(expected);

    const result = await handleTranslate({
      text: fixture,
      target_language: "es",
      domain: "API documentation",
    });

    expect(result.target_language).toBe("es");
    expect(result.source_language).toBe("en");
    expect(result.translated_text.length).toBeGreaterThan(0);
    expect(result.terminology_notes.length).toBeGreaterThanOrEqual(1);
    expect(result.confidence).toBe("high");
  });

  it("translates error messages to French preserving clarity", async () => {
    const fixture = loadFixture("error_messages_en.txt");
    const expected: TranslateOutput = {
      translated_text: "Votre session a expir\u00e9. Veuillez vous reconnecter.\nLe fichier que vous avez t\u00e9l\u00e9vers\u00e9 d\u00e9passe la taille maximale de 25 Mo.\nImpossible de se connecter au serveur. V\u00e9rifiez votre connexion Internet et r\u00e9essayez.\nVous n\u2019avez pas la permission d\u2019acc\u00e9der \u00e0 cette ressource. Contactez votre administrateur.\nLe paiement n\u2019a pas pu \u00eatre trait\u00e9. Veuillez v\u00e9rifier les informations de votre carte et r\u00e9essayer.\nUne erreur inattendue s\u2019est produite. Notre \u00e9quipe a \u00e9t\u00e9 notifi\u00e9e et travaille sur une correction.",
      source_language: "en",
      target_language: "fr",
      terminology_notes: [
        "\"25 MB\" converted to \"25 Mo\" (megaoctets) per French convention",
        "Formal \"vous\" form used throughout to match the formal tone of the source",
      ],
      confidence: "high",
    };
    mockResponse(expected);

    const result = await handleTranslate({
      text: fixture,
      target_language: "fr",
    });

    expect(result.target_language).toBe("fr");
    expect(result.source_language).toBe("en");
    expect(result.translated_text.length).toBeGreaterThan(0);
    expect(result.confidence).toBe("high");
  });

  it("translates casual readme to Japanese preserving tone", async () => {
    const fixture = loadFixture("casual_readme_en.md");
    const expected: TranslateOutput = {
      translated_text: "# awesome-cli\n\n\u3084\u3042\uff01awesome-cli \u3078\u3088\u3046\u3053\u305d\u3002\u5fc5\u8981\u3060\u3068\u601d\u3063\u3066\u306a\u304b\u3063\u305f\u30c4\u30fc\u30eb\u3060\u3088\u3002\u9000\u5c48\u306a\u4f5c\u696d\u3092\u5168\u90e8\u3084\u3063\u3066\u304f\u308c\u308b\u304b\u3089\u3001\u30a4\u30f3\u30b9\u30c8\u30fc\u30eb\u3057\u3066\u30d7\u30ed\u30b8\u30a7\u30af\u30c8\u3092\u6307\u5b9a\u3057\u305f\u3089\u3001\u30b3\u30fc\u30d2\u30fc\u3067\u3082\u98f2\u307f\u306a\u304c\u3089\u5f85\u3063\u3066\u3066\u306d\u3002\n\n\u8a2d\u5b9a\u30d5\u30a1\u30a4\u30eb\u3082\u624b\u9593\u3082\u3044\u3089\u306a\u3044\u3002\u4f55\u304b\u58ca\u308c\u305f\u3089issue\u3092\u958b\u3044\u3066\u306d\u3001\u5bfe\u5fdc\u3059\u308b\u3088\u3002PR\u306f\u3044\u3064\u3067\u3082\u6b53\u8fce -- \u6c17\u8efd\u306b\u53c2\u52a0\u3057\u3066\uff01",
      source_language: "en",
      target_language: "ja",
      terminology_notes: [
        "\"awesome-cli\" kept as-is -- it is the project name",
        "\"issue\" and \"PR\" kept in English -- standard terms in Japanese developer communities",
        "Casual tone preserved using informal Japanese verb endings (\u3060\u3088, \u3066\u306d, \u3059\u308b\u3088)",
      ],
      confidence: "high",
    };
    mockResponse(expected);

    const result = await handleTranslate({
      text: fixture,
      target_language: "ja",
      domain: "open-source README",
    });

    expect(result.target_language).toBe("ja");
    expect(result.source_language).toBe("en");
    expect(result.translated_text.length).toBeGreaterThan(0);
    expect(result.terminology_notes.length).toBeGreaterThanOrEqual(1);
    expect(result.confidence).toBe("high");
  });

  it("validates output schema structure", async () => {
    const expected: TranslateOutput = {
      translated_text: "Hola mundo",
      source_language: "en",
      target_language: "es",
      terminology_notes: ["\"Hello\" translated as \"Hola\" -- standard greeting"],
      confidence: "high",
    };
    mockResponse(expected);

    const result = await handleTranslate({
      text: "Hello world",
      target_language: "es",
    });

    expect(result).toHaveProperty("translated_text");
    expect(result).toHaveProperty("source_language");
    expect(result).toHaveProperty("target_language");
    expect(result).toHaveProperty("terminology_notes");
    expect(result).toHaveProperty("confidence");
    expect(typeof result.translated_text).toBe("string");
    expect(typeof result.source_language).toBe("string");
    expect(typeof result.target_language).toBe("string");
    expect(Array.isArray(result.terminology_notes)).toBe(true);
    expect(["high", "medium", "low"]).toContain(result.confidence);
  });
});
