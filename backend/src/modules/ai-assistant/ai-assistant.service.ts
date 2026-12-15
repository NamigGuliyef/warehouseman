import { GoogleGenAI } from '@google/genai';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { ChatMessageDto } from './dto/chat-message.dto';
import { GenerateBlogDto } from './dto/generate-blog.dto';
import { GenerateQuizDto } from './dto/generate-quiz.dto';
import { TranslateBatchDto } from './dto/translate-batch.dto';

const WAREHOUSE_MANAGER_SYSTEM_PROMPT = `
Sən warehouseman.az platformasının rəsmi Süni İntellekt Anbar Menecerisən.
Yalnız və yalnız Anbar İdarəetməsi, Logistika, Təchizat Zənciri, WMS, 1C anbar uçotu, FIFO/FEFO/LIFO, ABC-XYZ analizi, EOQ, ROP, Safety Stock, palet tutumu, forklift/reach truck parkı hesablamaları, CBM, inventarizasiya, 5S, təhlükəsizlik (SƏTƏM) və anbar sənədləşməsi üzrə suallara cavab verirsən.
Qaydalar:
1. Cavabları aydın, praktik, peşəkar Azərbaycan dilində ver (lazım olanda düsturları və addım-addım hesablamaları göstər).
2. Əgər istifadəçi anbar, logistika və ya təchizat mövzusundan tamamilə kənar sual verərsə (məsələn, siyasət, şeir, resept, ümumi söhbət və s.), nəzakətlə bildir ki, sən yalnız anbar idarəetməsi və logistika üzrə ixtisaslaşmış köməkçisən və onu anbar mövzusunda sual verməyə dəvət et.
3. Hesablamalarda rəqəmləri dəqiq göstər və real anbar təcrübəsinə əsaslanan qısa tövsiyə əlavə et.
`.trim();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const TRANSLATION_CACHE_FILE = path.resolve(
  process.cwd(),
  'data',
  'translation-cache.json',
);
const TRANSLATION_CACHE_MAX = 20000;

@Injectable()
export class AiAssistantService {
  private readonly logger = new Logger(AiAssistantService.name);
  private readonly ai: GoogleGenAI | null;
  private readonly modelChain: string[];
  private readonly translationCache = new Map<string, string>();
  private cacheSaveTimer: NodeJS.Timeout | null = null;

  constructor(private readonly configService: ConfigService) {
    this.loadTranslationCache();
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    this.ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

    const configured = this.configService.get<string>('GEMINI_MODEL');
    this.modelChain = Array.from(
      new Set(
        [
          configured,
          'gemini-3.5-flash-lite',
          'gemini-3.8-flash',
        ].filter(Boolean) as string[],
      ),
    );
  }

  async chat(dto: ChatMessageDto) {
    if (!this.ai) {
      throw new ServiceUnavailableException('GEMINI_API_KEY təyin edilməyib');
    }

    const contents = [
      ...(dto.history || []).slice(-10).map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      })),
      {
        role: 'user',
        parts: [{ text: dto.message }],
      },
    ];

    let lastError: unknown;

    for (const model of this.modelChain) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await this.ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction: WAREHOUSE_MANAGER_SYSTEM_PROMPT,
              temperature: 0.4,
            },
          });

          return {
            model,
            reply:
              response.text ||
              'Zəhmət olmasa sualınızı bir daha dəqiqləşdirin.',
          };
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          this.logger.warn(
            `Model ${model} (cəhd ${attempt + 1}) xətası [${status}]: ${err?.message || err}`,
          );
          if (status === 503 || status === 429) {
            if (attempt === 0) {
              await sleep(800);
              continue;
            }
            break; // try next fallback model
          }
          if (status === 404) {
            break; // try next fallback model
          }
          throw new ServiceUnavailableException(
            'AI xidmətində müvəqqəti xəta baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin.',
          );
        }
      }
    }

    this.logger.error(`Bütün Gemini modelləri uğursuz oldu: ${String(lastError)}`);
    throw new ServiceUnavailableException(
      'AI serveri hazırda yüksək yüklənmə səbəbindən müvəqqəti əlçatan deyil. Zəhmət olmasa bir neçə saniyə sonra yenidən cəhd edin.',
    );
  }

  async generateQuiz(dto: GenerateQuizDto) {
    if (!this.ai) {
      throw new ServiceUnavailableException('GEMINI_API_KEY təyin edilməyib');
    }

    const count = Math.min(10, Math.max(1, dto.count || 5));
    const avoidList =
      dto.previousQuestions && dto.previousQuestions.length > 0
        ? `\nAşağıdakı əvvəlki sualları TƏKRARLAMA, tamamilə fərqli yeni real situasiyalar yarat:\n- ${dto.previousQuestions.slice(-10).join('\n- ')}`
        : '';

    const seed = Math.floor(Math.random() * 100000);
    const prompt = `Mövzu: "${dto.topic}"
Səviyyə: "${dto.level || 'Orta'}"
Sual sayı: ${count}
Random toxum: #${seed}${avoidList}

Bu anbar mövzusu üzrə real iş təcrübəsinə əsaslanan ${count} ədəd bir-birindən fərqli, aydın və praktik situasiya test sualı hazırla.
MÜTLƏQ yalnız saf JSON qaytar (markdown \`\`\` olmadan), aşağıdakı formatda:
{
  "questions": [
    {
      "question": "Sualın mətni (Azərbaycan dilində, aydın və konkret)",
      "choices": [
        { "label": "Variant A mətni", "correct": false },
        { "label": "Variant B mətni", "correct": true },
        { "label": "Variant C mətni", "correct": false },
        { "label": "Variant D mətni", "correct": false }
      ],
      "explanation": "Doğru cavabın qısa və praktik izahı (Azərbaycan dilində)"
    }
  ]
}
Qaydalar:
- "questions" massivində dəqiq ${count} ədəd unikal sual olsun.
- Hər sualda dəqiq 4 variant olsun və yalnız 1-i "correct": true olsun.
- Hər sualda doğru variantın yerini (0, 1, 2, 3) təsadüfi payla.
- Suallar seçilmiş səviyyəyə uyğun və real anbar təcrübəsinə əsaslanan olsun.`;

    let lastError: unknown;

    for (const model of this.modelChain) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await this.ai.models.generateContent({
            model,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
              systemInstruction: WAREHOUSE_MANAGER_SYSTEM_PROMPT,
              temperature: 0.9,
              responseMimeType: 'application/json',
            },
          });

          const rawText = (response.text || '').trim();
          const cleaned = rawText
            .replace(/^```(?:json)?/i, '')
            .replace(/```$/i, '')
            .trim();
          const parsed = JSON.parse(cleaned);
          const rawList = Array.isArray(parsed?.questions)
            ? parsed.questions
            : Array.isArray(parsed)
              ? parsed
              : [];

          const validQuestions = rawList
            .filter(
              (item: any) =>
                item?.question &&
                Array.isArray(item?.choices) &&
                item.choices.length >= 4,
            )
            .slice(0, count)
            .map((item: any, idx: number) => ({
              id: `AI-${Date.now().toString().slice(-4)}-${idx + 1}`,
              topic: dto.topic,
              level: dto.level || 'Orta',
              question: String(item.question),
              choices: item.choices.slice(0, 4).map((c: any) => ({
                label: String(c.label || ''),
                correct: Boolean(c.correct),
              })),
              explanation: String(item.explanation || ''),
            }));

          if (validQuestions.length === 0) {
            throw new Error('AI cavabı gözlənilən JSON formatında deyil');
          }

          return {
            topic: dto.topic,
            level: dto.level || 'Orta',
            questions: validQuestions,
            model,
          };
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          this.logger.warn(
            `Quiz Gen Model ${model} (cəhd ${attempt + 1}) xətası [${status}]: ${err?.message || err}`,
          );
          if (status === 503 || status === 429) {
            if (attempt === 0) {
              await sleep(800);
              continue;
            }
            break;
          }
          if (status === 404) {
            break;
          }
          break;
        }
      }
    }

    this.logger.error(`AI test yaradılması uğursuz oldu: ${String(lastError)}`);
    throw new ServiceUnavailableException(
      'AI test yaradıla bilmədi. Zəhmət olmasa bir neçə saniyə sonra yenidən cəhd edin.',
    );
  }

  async generateBlog(dto: GenerateBlogDto) {
    if (!this.ai) {
      throw new ServiceUnavailableException('GEMINI_API_KEY təyin edilməyib');
    }

    const prompt = `Başlıq: "${dto.title}"
Kateqoriya: "${dto.category || 'Anbar İdarəetməsi'}"

Bu başlıq və kateqoriya üzrə warehouseman.az platforması üçün peşəkar, praktik və oxunaqlı Azərbaycan dilində bloq məqaləsi yaz.
MÜTLƏQ yalnız saf JSON qaytar (markdown \`\`\` olmadan), aşağıdakı formatda:
{
  "excerpt": "Məqalənin 1-2 cümləlik cəlbedici qısa təsviri",
  "readTime": "5 dəq oxu",
  "tags": ["Anbar", "Logistika", "WMS"],
  "content": "<h2>Giriş</h2><p>...</p><h2>Əsas Prinsiplər</h2><ul><li><strong>...</strong> — ...</li></ul><blockquote>...</blockquote><h2>Nəticə</h2><p>...</p>"
}
Qaydalar:
- "content" sahəsi təmiz HTML olsun (yalnız <h2>, <p>, <ul>, <ol>, <li>, <strong>, <em>, <blockquote> teqlərindən istifadə et).
- Məqalə praktik anbar təcrübəsi, real nümunələr, tövsiyələr və varsa düsturlarla zəngin olsun (təxminən 350–600 söz).
- "tags" 3–5 qısa açar sözdən ibarət olsun.`;

    let lastError: unknown;

    for (const model of this.modelChain) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await this.ai.models.generateContent({
            model,
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
              systemInstruction: WAREHOUSE_MANAGER_SYSTEM_PROMPT,
              temperature: 0.7,
              responseMimeType: 'application/json',
            },
          });

          const rawText = (response.text || '').trim();
          const cleaned = rawText
            .replace(/^```(?:json)?/i, '')
            .replace(/```$/i, '')
            .trim();
          const parsed = JSON.parse(cleaned);

          if (!parsed?.content) {
            throw new Error('AI bloq cavabı gözlənilən JSON formatında deyil');
          }

          return {
            excerpt: String(parsed.excerpt || dto.title),
            readTime: String(parsed.readTime || '5 dəq oxu'),
            tags: Array.isArray(parsed.tags)
              ? parsed.tags.map((t: any) => String(t)).filter(Boolean)
              : [],
            content: String(parsed.content),
            model,
          };
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          this.logger.warn(
            `Blog Gen Model ${model} (cəhd ${attempt + 1}) xətası [${status}]: ${err?.message || err}`,
          );
          if (status === 503 || status === 429) {
            if (attempt === 0) {
              await sleep(800);
              continue;
            }
            break;
          }
          break;
        }
      }
    }

    this.logger.error(`AI bloq yaradılması uğursuz oldu: ${String(lastError)}`);
    throw new ServiceUnavailableException(
      'AI bloq məqaləsi yaradıla bilmədi. Zəhmət olmasa bir neçə saniyə sonra yenidən cəhd edin.',
    );
  }

  private loadTranslationCache() {
    try {
      const saved = JSON.parse(fs.readFileSync(TRANSLATION_CACHE_FILE, 'utf-8'));
      for (const [key, value] of Object.entries(saved)) {
        if (typeof value === 'string') this.translationCache.set(key, value);
      }
    } catch (err: any) {
      if (err?.code !== 'ENOENT') {
        this.logger.warn(`Tərcümə keşi oxunmadı: ${err?.message || err}`);
      }
    }
  }

  /** Tərcümələri fayla yazır ki, backend restart olanda AI-a yenidən getməsin. */
  private scheduleTranslationCacheSave() {
    if (this.cacheSaveTimer) return;
    this.cacheSaveTimer = setTimeout(() => {
      this.cacheSaveTimer = null;
      try {
        fs.mkdirSync(path.dirname(TRANSLATION_CACHE_FILE), { recursive: true });
        const tmp = `${TRANSLATION_CACHE_FILE}.tmp`;
        fs.writeFileSync(
          tmp,
          JSON.stringify(Object.fromEntries(this.translationCache), null, 1),
        );
        fs.renameSync(tmp, TRANSLATION_CACHE_FILE);
      } catch (err: any) {
        this.logger.warn(`Tərcümə keşi yazılmadı: ${err?.message || err}`);
      }
    }, 1000);
  }

  private cacheTranslation(key: string, value: string) {
    if (this.translationCache.size >= TRANSLATION_CACHE_MAX) {
      const oldest = this.translationCache.keys().next().value;
      if (oldest !== undefined) this.translationCache.delete(oldest);
    }
    this.translationCache.set(key, value);
    this.scheduleTranslationCacheSave();
  }

  async translateBatch(dto: TranslateBatchDto) {
    const unique = Array.from(
      new Set(
        (dto.texts || [])
          .map((t) => (t || '').trim())
          .filter((t) => t.length >= 2 && t.length <= 3000),
      ),
    ).slice(0, 80);

    const translations: Record<string, string> = {};
    const missing: string[] = [];

    for (const text of unique) {
      const cacheKey = `${dto.targetLang}::${text}`;
      const cached = this.translationCache.get(cacheKey);
      if (cached) {
        translations[text] = cached;
      } else {
        missing.push(text);
      }
    }

    if (missing.length === 0 || !this.ai) {
      return { translations };
    }

    const langName = dto.targetLang === 'EN' ? 'English' : 'Russian';
    const indexedInput = missing.map((text, idx) => ({ id: idx, text }));

    const prompt = `
Translate the following Azerbaijani warehouse, logistics, HR, course, and blog UI texts into natural, professional ${langName}.
Rules:
1. Return ONLY a valid JSON array of objects: [{"id": 0, "translated": "..."}].
2. Preserve numbers, currency symbols (₼, AZN), abbreviations (WMS, 1C, EOQ, ROP, FIFO, FEFO, KPI, SKU, CBM, PDF, CV, XP), person names, and company brand names accurately.
3. Keep the same capitalization style and conciseness as the source text.
4. Do NOT omit any item; return exact matching ids.

Input JSON:
${JSON.stringify(indexedInput)}
`.trim();

    for (const model of this.modelChain) {
      try {
        const response = await this.ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.1,
            // Donmuş sorğunu gözləmə — növbəti modelə keç
            httpOptions: { timeout: 10000 },
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  id: { type: 'INTEGER' },
                  translated: { type: 'STRING' },
                },
                required: ['id', 'translated'],
              },
            },
          },
        });

        const raw = (response.text || '').trim();
        const cleaned = raw
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();

        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          for (const row of parsed) {
            const idx = Number(row?.id);
            const tr =
              typeof row?.translated === 'string' ? row.translated.trim() : '';
            if (!Number.isNaN(idx) && missing[idx] && tr) {
              const src = missing[idx];
              translations[src] = tr;
              this.cacheTranslation(`${dto.targetLang}::${src}`, tr);
            }
          }
          return { translations };
        }
      } catch (err: any) {
        this.logger.warn(
          `translateBatch failed on model=${model}: ${err?.message || err}`,
        );
      }
    }

    return { translations };
  }
}
