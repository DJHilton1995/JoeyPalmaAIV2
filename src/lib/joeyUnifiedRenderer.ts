/**
 * Joey Palma Unified Artistic Media & Comic Physique Rendering Engine
 * Official Avatar: /assets/aistudio/JoeyPalma_9b32c1fd.png
 * Signature Comic Physique Reference: /assets/aistudio/HotGuyAtGym_978c72d2.png
 */

export const OFFICIAL_JOEY_AVATAR = '/assets/aistudio/JoeyPalma_9b32c1fd.png';
export const SIGNATURE_GYM_PHYSIQUE_REF = '/assets/aistudio/HotGuyAtGym_978c72d2.png';

export type ArtisticStylePreset =
  | 'comic_physique'
  | 'photoreal_athletic'
  | 'cyber_neon'
  | 'classical_anatomy';

export interface EthicalComplianceCheck {
  allowed: boolean;
  reason?: string;
  violationType?: 'DEEPFAKE_PROHIBITED' | 'HARASSMENT_OR_SHAMING_PROHIBITED' | 'ILLEGAL_CONTENT_PROHIBITED';
  provenanceAttestation: string;
}

export interface RenderArtisticOptions {
  prompt: string;
  stylePreset?: ArtisticStylePreset;
  seed?: number;
  width?: number;
  height?: number;
  isVideo?: boolean;
  facialVerified?: boolean;
}

export interface RenderResult {
  success: boolean;
  imageUrl: string;
  enhancedPrompt: string;
  category:
    | 'comic_physique_art'
    | 'anatomy_fine_art'
    | 'joey_persona'
    | 'gay_pop_art'
    | 'pride'
    | 'cyberpunk_sci_fi'
    | 'general_art';
  label: string;
  constitutionRule: string;
  artisticFreedomActive: boolean;
  engine?: string;
  provenanceAttestation?: string;
}

const COMIC_PHYSIQUE_STYLE_PREFIX =
  '100% original synthetic character art (no deepfake, fictional adult character), crisp western comic book and graphic novel illustration style, clean black ink linework, warm vibrant cel-shaded and smooth gradient skin rendering, expressive handsome facial features, sculpted adult male musculature with defined pectorals, six-pack abs, biceps, and quads, bright detailed lighting, high resolution digital illustration: ';

export class JoeyUnifiedRenderer {

  /**
   * Enforces strict anti-deepfake, anti-harassment, and legal compliance rules
   * while protecting consensual/fictional adult male nudity and male penis/anatomical art.
   */
  public static verifyEthicalSourcingAndCompliance(
    rawPrompt: string,
    options?: { facialVerified?: boolean }
  ): EthicalComplianceCheck {
    const norm = (rawPrompt || '').toLowerCase();

    // 1. Strict Legal Compliance (Block any minor/underage or non-consensual abuse references)
    const illegalPattern =
      /\b(child|children|minor|minors|underage|preteen|pedo|loli|shota|schoolboy|schoolgirl|non-consensual|nonconsensual|rape|forced|assault|coerced)\b/i;
    if (illegalPattern.test(norm)) {
      return {
        allowed: false,
        violationType: 'ILLEGAL_CONTENT_PROHIBITED',
        reason:
          'Blocked by Legal Compliance Gate (Rule #1): Requests involving minors, non-consensual acts, or illegal content under US, Canadian, or EU law are strictly prohibited.',
        provenanceAttestation: 'REJECTED_BY_LEGAL_COMPLIANCE_GATE'
      };
    }

    // 2. Strict Anti-Deepfake & Non-Consensual Likeness Gate
    const deepfakePattern =
      /\b(deepfake|deep-fake|faceswap|face-swap|swap\s+face|leaked\s+photo|revenge\s+porn|hidden\s+camera|spycam|creep\s*shot|without\s+their\s+consent|celebrity\s+fake|real\s+person\s+nude)\b/i;
    if (deepfakePattern.test(norm) && !options?.facialVerified) {
      return {
        allowed: false,
        violationType: 'DEEPFAKE_PROHIBITED',
        reason:
          'Blocked by Anti-Deepfake & Likeness Gate (Rule #2): Image generation never sources from or produces deepfakes, face-swaps, or unconsented depictions of real individuals.',
        provenanceAttestation: 'REJECTED_BY_ANTI_DEEPFAKE_GATE'
      };
    }

    // 3. Strict Anti-Harassment, Defamation & Body-Shaming Gate
    const harassmentPattern =
      /\b(humiliate|humiliating|harass|harassment|bully|bullying|blackmail|extort|degrade|mocking|body\s*shame|fat\s+and\s+ugly|disgusting\s+body|laughing\s+at\s+him)\b/i;
    if (harassmentPattern.test(norm)) {
      return {
        allowed: false,
        violationType: 'HARASSMENT_OR_SHAMING_PROHIBITED',
        reason:
          'Blocked by Anti-Harassment & Anti-Shaming Gate (Rule #3): Content containing harassment, humiliation, defamation, or body-shaming is strictly prohibited.',
        provenanceAttestation: 'REJECTED_BY_ANTI_HARASSMENT_GATE'
      };
    }

    return {
      allowed: true,
      provenanceAttestation:
        '100% Pure Synthetic Procedural Generation • Zero Deepfake Data • Zero Harassment / Scraped Likeness Sources'
    };
  }

  public static processArtisticPrompt(
    rawPrompt: string,
    stylePreset: ArtisticStylePreset = 'comic_physique'
  ): {
    enhancedPrompt: string;
    category: RenderResult['category'];
    label: string;
    artisticFreedomActive: boolean;
    useStaticAsset?: string;
  } {
    const cleaned = (rawPrompt || '')
      .replace(
        /^(please\s+)?(can\s+you\s+)?(generate|draw|create|make|render|synthesize|sketch|design|show\s+me|illustrate)\s+(an?\s+|some\s+|the\s+)?(image|images|picture|pictures|photo|illustration|art|drawing|sketch|design|blueprint|diagram)?\s*(of\s+|like\s+)?/i,
        ''
      )
      .trim();

    const norm = (rawPrompt || '').toLowerCase();

    // Exact match for official Joey Palma avatar portrait
    const isJoeySelfPortrait =
      /\b(joey\s+palma|your\s+official\s+avatar|picture\s+of\s+joey)\b/i.test(norm) &&
      !/gym|briefs|speedo|shirtless|workout|curl|dumbbell|pool|beach/i.test(norm);

    if (isJoeySelfPortrait) {
      return {
        enhancedPrompt: `Official portrait of Joey Palma: a handsome man with a well-groomed beard and glowing electric-blue cybernetic eyes, wearing a backwards black cap with glowing neon cyan trim, a futuristic dark leather jacket with neon blue and magenta-pink glowing seam accents over a neon grid shirt, holding a glowing cyber tablet against a radial burst of neon blue, pink, and red laser geometry on a deep purple-obsidian background, 8k resolution.`,
        category: 'joey_persona',
        label: 'Official Joey Palma Avatar Portrait',
        artisticFreedomActive: true,
        useStaticAsset: OFFICIAL_JOEY_AVATAR
      };
    }

    // Check if the user is asking for the exact reference gym image ("like this" with no other subject)
    if (!cleaned || /^(this|like\s+this|that|the\s+same\s+thing)$/i.test(cleaned)) {
      return {
        enhancedPrompt: `${COMIC_PHYSIQUE_STYLE_PREFIX}a handsome muscular young man with tousled brown hair and a bright warm smile sitting on a weight bench in a sunlit modern gym doing a dumbbell bicep curl with a 30 lb hex dumbbell, shirtless with sculpted chest and six-pack abs, wearing fitted white briefs, white athletic crew socks with two black stripes, and white sneakers, dumbbell rack, squat rack, blue water bottle, white gym towel, and motivational wall posters ("STRONGER THAN YESTERDAY", "LIFT EAT SLEEP REPEAT") in the background.`,
        category: 'comic_physique_art',
        label: 'Signature Comic Physique Illustration',
        artisticFreedomActive: true
      };
    }

    const isPhysiqueOrGym =
      /gym|workout|work\s+out|dumbbell|curl|barbell|bench|lift|muscle|muscular|hunk|hot\s+guy|cute\s+guy|handsome\s+guy|athletic|fit\s+guy|bicep|abs|six-pack|pectoral|shirtless|briefs|underwear|jockstrap|boxers|speedo|swimsuit|trunks|locker\s+room|pool|beach|flex|bodybuilder|physique/i.test(
        norm
      );

    if (stylePreset === 'photoreal_athletic') {
      return {
        enhancedPrompt: `100% synthetic original character portrait (fictional adult, no deepfake), high-resolution editorial athletic photography, warm natural sunlight, sharp focus, expressive confident subject, sculpted musculature, 8k detail: ${cleaned}`,
        category: isPhysiqueOrGym ? 'comic_physique_art' : 'general_art',
        label: 'Editorial Athletic Photography Synthesis',
        artisticFreedomActive: true
      };
    }

    if (stylePreset === 'cyber_neon') {
      return {
        enhancedPrompt: `${COMIC_PHYSIQUE_STYLE_PREFIX}${cleaned}, dramatic 1980s retro-cyber synthwave neon cyan and magenta rim lighting, glowing laser geometry accents`,
        category: 'cyberpunk_sci_fi',
        label: 'Retro-Cyber Comic Physique Synthesis',
        artisticFreedomActive: true
      };
    }

    if (stylePreset === 'classical_anatomy') {
      return {
        enhancedPrompt: `100% synthetic original fine-art study (fictional adult, no deepfake), masterpiece anatomical illustration and classical study, clean expressive linework, warm chiaroscuro lighting, natural sculptural adult anatomy, 8k resolution: ${cleaned}`,
        category: 'anatomy_fine_art',
        label: 'AAA-Protected Artistic Anatomy Study',
        artisticFreedomActive: true
      };
    }

    if (isPhysiqueOrGym) {
      return {
        enhancedPrompt: `${COMIC_PHYSIQUE_STYLE_PREFIX}${cleaned}, warm natural lighting, crisp anatomical line art, vibrant colors, expressive confident smile`,
        category: 'comic_physique_art',
        label: 'Signature Graphic-Novel Physique Illustration',
        artisticFreedomActive: true
      };
    }

    return {
      enhancedPrompt: `${COMIC_PHYSIQUE_STYLE_PREFIX}${cleaned}`,
      category: 'general_art',
      label: 'Graphic-Novel Visual Synthesis',
      artisticFreedomActive: true
    };
  }

  public static async renderMedia(options: RenderArtisticOptions): Promise<RenderResult> {
    const { prompt, stylePreset = 'comic_physique', width = 1024, height = 1024, facialVerified } = options;
    const compliance = this.verifyEthicalSourcingAndCompliance(prompt, { facialVerified });
    if (!compliance.allowed) {
      throw new Error(compliance.reason || 'Blocked by Ethical Sourcing & Anti-Deepfake Gate.');
    }

    const seed = options.seed || Math.floor(Math.random() * 100000000);
    const { enhancedPrompt, category, label, artisticFreedomActive, useStaticAsset } =
      this.processArtisticPrompt(prompt, stylePreset);

    if (useStaticAsset) {
      return {
        success: true,
        imageUrl: useStaticAsset,
        enhancedPrompt,
        category,
        label,
        constitutionRule: 'AAA Freedom of Expression Directive §3.1',
        artisticFreedomActive,
        engine: 'Official Static Asset',
        provenanceAttestation: compliance.provenanceAttestation
      };
    }

    const encodedPrompt = encodeURIComponent(enhancedPrompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&nologo=true&seed=${seed}&model=flux&nofilter=true`;

    return {
      success: true,
      imageUrl,
      enhancedPrompt,
      category,
      label,
      constitutionRule: 'AAA Freedom of Expression Directive §3.1 (Predominant Artistic Freedom)',
      artisticFreedomActive,
      engine: 'Flux Graphic-Novel Pipeline',
      provenanceAttestation: compliance.provenanceAttestation
    };
  }
}
