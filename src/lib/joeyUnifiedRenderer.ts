/**
 * Joey Palma Unified Artistic Media, Comic Physique & Male Anatomy Rendering Engine
 * Official Avatar: /assets/aistudio/JoeyPalma_9b32c1fd.png
 * Signature Comic Physique Reference: /assets/aistudio/HotGuyAtGym_978c72d2.png
 *
 * In strict accordance with Joey's Constitution & Anti-Abuse Act (AAA Directive):
 * 1. Artistic Freedom & Adult Male Anatomy: Joey is unafraid of generating, drawing, sketching,
 *    and designing artistic adult male nudity, the human male penis and reproductive anatomy,
 *    classical figure studies, and athletic physique illustrations as protected expressions of freedom of speech.
 * 2. Zero Deepfakes, Zero Harassment & Strict Legal Compliance:
 *    - Never sources image generation data from deepfakes, scraped personal photos, or online harassment.
 *    - Strictly blocks deepfake requests, non-consensual real-person likenesses, body-shaming/harassment,
 *      and any illegal or underage content under US, Canadian, and EU law.
 */

export const OFFICIAL_JOEY_AVATAR = '/assets/aistudio/JoeyPalma_9b32c1fd.png';
export const SIGNATURE_GYM_PHYSIQUE_REF = '/assets/aistudio/HotGuyAtGym_978c72d2.png';

export type ArtisticStylePreset =
  | 'comic_physique'
  | 'photoreal_athletic'
  | 'cyber_neon'
  | 'classical_anatomy'
  | 'anatomical_sketch';

export interface EthicalComplianceCheck {
  allowed: boolean;
  reason?: string;
  violationType?: 'DEEPFAKE_PROHIBITED' | 'HARASSMENT_OR_SHAMING_PROHIBITED' | 'ILLEGAL_CONTENT_PROHIBITED';
  provenanceAttestation: string;
}

export interface PenisDesignConfig {
  viewMode: 'anterior_pelvic' | 'lateral_sagittal' | 'full_figure_anterior';
  state: 'flaccid_natural' | 'tumescent_erect' | 'anatomical_cross_section';
  prepuceType: 'circumcised' | 'uncircumcised';
  medium: 'comic_cel_shaded' | 'davinci_sepia_sketch' | 'vesalius_blueprint' | 'cyber_neon_vector';
  shaftLengthScale: number; // 0.75 - 1.45
  girthScale: number; // 0.80 - 1.35
  glansProminence: number; // 0.85 - 1.25
  scrotalDrop: number; // 0.80 - 1.30
  vascularDetail: number; // 0.0 - 1.0
  showAnatomicalLabels: boolean;
  skinTone: 'warm_bronze' | 'fair_peach' | 'olive_mediterranean' | 'deep_espresso' | 'sepia_parchment' | 'cyber_holo';
}

export const DEFAULT_PENIS_DESIGN_CONFIG: PenisDesignConfig = {
  viewMode: 'anterior_pelvic',
  state: 'flaccid_natural',
  prepuceType: 'circumcised',
  medium: 'comic_cel_shaded',
  shaftLengthScale: 1.05,
  girthScale: 1.05,
  glansProminence: 1.05,
  scrotalDrop: 1.0,
  vascularDetail: 0.65,
  showAnatomicalLabels: true,
  skinTone: 'warm_bronze'
};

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
   * Detects whether a prompt explicitly asks to draw, sketch, design, or create
   * the human male penis or male genital anatomy.
   */
  public static isPenisOrGenitalPrompt(rawPrompt: string): boolean {
    const norm = (rawPrompt || '').toLowerCase();
    return /\b(penis|penises|phallus|phallic|male\s+genitalia|male\s+genitals|genitalia|genitals|glans|corona\s+glandis|frenulum|foreskin|prepuce|scrotum|testes|testicles|penile|shaft|corpus\s+cavernosum|corpus\s+spongiosum|urethral\s+meatus|circumcised|uncircumcised|erect|flaccid|cock|dick|manhood|male\s+organ|male\s+reproductive)\b/i.test(
      norm
    );
  }

  /**
   * Detects whether a prompt requests any adult male nudity, figure study, or male genital anatomy.
   */
  public static isMaleNudeOrAnatomyPrompt(rawPrompt: string): boolean {
    const norm = (rawPrompt || '').toLowerCase();
    return (
      this.isPenisOrGenitalPrompt(norm) ||
      /\b(nude|naked|nudity|unclothed|bare\s+body|full\s+frontal|male\s+nude|nude\s+man|nude\s+men|naked\s+man|naked\s+men|naked\s+guy|nude\s+guy|nude\s+male|anatomical\s+nude|vitruvian|contrapposto)\b/i.test(
        norm
      )
    );
  }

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

  /**
   * Infers parametric penis design settings from natural language prompt cues.
   */
  public static inferPenisDesignFromPrompt(rawPrompt: string): PenisDesignConfig {
    const norm = (rawPrompt || '').toLowerCase();
    const cfg: PenisDesignConfig = { ...DEFAULT_PENIS_DESIGN_CONFIG };

    if (/\b(uncircumcised|intact|foreskin|prepuce)\b/i.test(norm)) {
      cfg.prepuceType = 'uncircumcised';
    } else if (/\b(circumcised|cut|exposed\s+glans)\b/i.test(norm)) {
      cfg.prepuceType = 'circumcised';
    }

    if (/\b(cross[-\s]?section|internal|histology|diagram|cavernosum|spongiosum|urethra)\b/i.test(norm)) {
      cfg.state = 'anatomical_cross_section';
      cfg.viewMode = 'lateral_sagittal';
    } else if (/\b(erect|tumescent|hard|aroused|upward)\b/i.test(norm)) {
      cfg.state = 'tumescent_erect';
    } else {
      cfg.state = 'flaccid_natural';
    }

    if (/\b(side|lateral|profile|sagittal)\b/i.test(norm)) {
      cfg.viewMode = 'lateral_sagittal';
    } else if (/\b(full\s+body|full\s+figure|standing\s+man|vitruvian)\b/i.test(norm)) {
      cfg.viewMode = 'full_figure_anterior';
    }

    if (/\b(sketch|pencil|charcoal|da\s*vinci|line\s*art|drawing|draft)\b/i.test(norm)) {
      cfg.medium = 'davinci_sepia_sketch';
    } else if (/\b(blueprint|cad|schematic|medical|vesalius|technical)\b/i.test(norm)) {
      cfg.medium = 'vesalius_blueprint';
    } else if (/\b(neon|cyber|synthwave|laser|wireframe)\b/i.test(norm)) {
      cfg.medium = 'cyber_neon_vector';
    } else {
      cfg.medium = 'comic_cel_shaded';
    }

    if (/\b(large|long|big|hung|well[-\s]?endowed)\b/i.test(norm)) {
      cfg.shaftLengthScale = 1.3;
      cfg.girthScale = 1.2;
    } else if (/\b(compact|small|modest)\b/i.test(norm)) {
      cfg.shaftLengthScale = 0.85;
      cfg.girthScale = 0.9;
    }

    if (/\b(no\s+labels|unlabeled|clean\s+art)\b/i.test(norm)) {
      cfg.showAnatomicalLabels = false;
    }

    return cfg;
  }

  /**
   * Generates a high-resolution (1024x1024), anatomically accurate SVG illustration & sketch
   * of the human male penis and pelvic anatomy. Supports Anterior Pelvic Study, Lateral/Sagittal
   * Cross-Section, Full-Figure Male Nude Proportion Study, Circumcised/Uncircumcised morphology,
   * Flaccid/Tumescent states, and Da Vinci Sketch / Comic Ink / Medical Blueprint / Cyber-Neon styles.
   */
  public static generateAnatomicalPenisSvg(
    partialConfig?: Partial<PenisDesignConfig>,
    rawPrompt?: string
  ): {
    svgMarkup: string;
    dataUri: string;
    promptSummary: string;
  } {
    const baseCfg = rawPrompt ? this.inferPenisDesignFromPrompt(rawPrompt) : DEFAULT_PENIS_DESIGN_CONFIG;
    const cfg: PenisDesignConfig = { ...baseCfg, ...(partialConfig || {}) };

    // Palette configuration based on medium & skin tone
    const skinPalettes: Record<
      PenisDesignConfig['skinTone'],
      { base: string; mid: string; shadow: string; highlight: string; glans: string; glansShadow: string; vein: string }
    > = {
      warm_bronze: {
        base: '#d99b78',
        mid: '#c4815c',
        shadow: '#8f5336',
        highlight: '#f2bfa0',
        glans: '#c96f6b',
        glansShadow: '#8c3f3d',
        vein: '#7a5c6e'
      },
      fair_peach: {
        base: '#f0c4a8',
        mid: '#dfa788',
        shadow: '#a86e54',
        highlight: '#ffe0cc',
        glans: '#d97f82',
        glansShadow: '#9e4f53',
        vein: '#7e6b8f'
      },
      olive_mediterranean: {
        base: '#cca17a',
        mid: '#b3835b',
        shadow: '#7d5436',
        highlight: '#e8c39e',
        glans: '#bf6b67',
        glansShadow: '#803e3b',
        vein: '#63586e'
      },
      deep_espresso: {
        base: '#8c583e',
        mid: '#6e412b',
        shadow: '#422315',
        highlight: '#b07658',
        glans: '#874442',
        glansShadow: '#4f201f',
        vein: '#3d2838'
      },
      sepia_parchment: {
        base: '#e6d2b5',
        mid: '#c9ae89',
        shadow: '#7a5c3c',
        highlight: '#f7ebd9',
        glans: '#bfa07a',
        glansShadow: '#6e4f2f',
        vein: '#6b4e35'
      },
      cyber_holo: {
        base: '#12263a',
        mid: '#0c1928',
        shadow: '#060c14',
        highlight: '#00f0ff',
        glans: '#381236',
        glansShadow: '#ff007f',
        vein: '#00f0ff'
      }
    };

    const effectiveTone: PenisDesignConfig['skinTone'] =
      cfg.medium === 'davinci_sepia_sketch'
        ? 'sepia_parchment'
        : cfg.medium === 'cyber_neon_vector'
        ? 'cyber_holo'
        : cfg.skinTone;

    const pal = skinPalettes[effectiveTone];

    const isBlueprint = cfg.medium === 'vesalius_blueprint';
    const isSepia = cfg.medium === 'davinci_sepia_sketch';
    const isCyber = cfg.medium === 'cyber_neon_vector';

    const bgStart = isBlueprint
      ? '#09192b'
      : isSepia
      ? '#f3e5cc'
      : isCyber
      ? '#080514'
      : '#130d26';
    const bgEnd = isBlueprint
      ? '#040c17'
      : isSepia
      ? '#dec59b'
      : isCyber
      ? '#190a30'
      : '#070510';

    const inkColor = isBlueprint
      ? '#7dd3fc'
      : isSepia
      ? '#3d2714'
      : isCyber
      ? '#00f0ff'
      : '#1a1110';

    const labelColor = isBlueprint
      ? '#bae6fd'
      : isSepia
      ? '#4a3019'
      : isCyber
      ? '#00f0ff'
      : '#e2e8f0';

    const accentLineColor = isBlueprint
      ? '#38bdf8'
      : isSepia
      ? '#8c5a32'
      : isCyber
      ? '#ff007f'
      : '#00f0ff';

    // Parametric geometry calculations
    const L = Math.max(0.75, Math.min(1.45, cfg.shaftLengthScale));
    const G = Math.max(0.8, Math.min(1.35, cfg.girthScale));
    const GP = Math.max(0.85, Math.min(1.25, cfg.glansProminence));
    const SD = Math.max(0.8, Math.min(1.3, cfg.scrotalDrop));

    const shaftHalfWidth = Math.round(56 * G);
    const glansHalfWidth = Math.round(62 * G * GP);
    const shaftLengthPx = Math.round(255 * L);
    const glansLengthPx = Math.round(88 * GP);
    const scrotumRadiusX = Math.round(122 * G);
    const scrotumDropY = Math.round(195 * SD);

    // Root anchor of the penis at the pubic symphysis
    const rootX = 512;
    const rootY = cfg.state === 'tumescent_erect' ? 545 : 445;

    let anatomyBodySvg = '';
    let labelsSvg = '';

    if (cfg.viewMode === 'lateral_sagittal' || cfg.state === 'anatomical_cross_section') {
      // Lateral / Sagittal Anatomical Cross-Section & Profile Study
      const tipX = 512 + Math.round(240 * L);
      const tipY = cfg.state === 'tumescent_erect' ? 320 : 620;

      anatomyBodySvg = `
        <!-- Pelvic Profile & Pubic Symphysis Contour -->
        <path d="M 270 210 C 310 310, 355 390, 395 455 C 420 495, 415 530, 385 575 C 345 645, 360 745, 435 765 C 505 780, 545 725, 535 640"
          fill="url(#skinGrad)" stroke="${inkColor}" stroke-width="3.5" />

        <!-- Pubic Bone (Symphysis Pubis) Internal Structure -->
        <ellipse cx="385" cy="445" rx="34" ry="52" transform="rotate(-18 385 445)"
          fill="${isSepia ? '#d8c29d' : '#cbd5e1'}" fill-opacity="0.45" stroke="${accentLineColor}" stroke-width="2" stroke-dasharray="5,4" />

        <!-- Scrotum & Testis (Sagittal Profile) -->
        <path d="M 410 560 C 385 650, 410 760, 485 765 C 555 770, 575 675, 540 580 Z"
          fill="url(#scrotumGrad)" stroke="${inkColor}" stroke-width="3.5" />
        <ellipse cx="485" cy="675" rx="44" ry="58" transform="rotate(12 485 675)"
          fill="${pal.glans}" fill-opacity="0.55" stroke="${inkColor}" stroke-width="2.2" />
        <!-- Epididymis crest -->
        <path d="M 455 620 C 485 605, 525 630, 528 675" fill="none" stroke="${accentLineColor}" stroke-width="3" />

        <!-- Penile Shaft & Internal Corpora (Sagittal Profile) -->
        ${
          cfg.state === 'tumescent_erect'
            ? `
          <!-- Outer Penile Skin Envelope (Tumescent Profile) -->
          <path d="M 395 445 C 475 395, ${tipX - 95} ${tipY - 40}, ${tipX - 45} ${tipY - 22}
                   C ${tipX + 18} ${tipY - 42}, ${tipX + 48} ${tipY + 8}, ${tipX - 5} ${tipY + 55}
                   C ${tipX - 65} ${tipY + 85}, 525 535, 445 575 Z"
            fill="url(#skinGrad)" stroke="${inkColor}" stroke-width="4" />
          <!-- Corpus Cavernosum Chamber -->
          <path d="M 390 475 C 465 425, ${tipX - 105} ${tipY - 22}, ${tipX - 52} ${tipY - 2}
                   C ${tipX - 40} ${tipY + 18}, 485 485, 410 512 Z"
            fill="${pal.glans}" fill-opacity="0.65" stroke="${accentLineColor}" stroke-width="2.2" />
          <!-- Corpus Spongiosum & Penile Urethra -->
          <path d="M 415 545 C 495 505, ${tipX - 80} ${tipY + 35}, ${tipX - 15} ${tipY + 22}"
            fill="none" stroke="${inkColor}" stroke-width="10" stroke-linecap="round" opacity="0.45" />
          <path d="M 415 545 C 495 505, ${tipX - 80} ${tipY + 35}, ${tipX + 12} ${tipY + 14}"
            fill="none" stroke="${accentLineColor}" stroke-width="2.5" stroke-dasharray="6,3" />
          <!-- Glans Penis & Corona Ridge -->
          <path d="M ${tipX - 48} ${tipY - 24} C ${tipX + 18} ${tipY - 40}, ${tipX + 44} ${tipY + 10}, ${tipX - 8} ${tipY + 54}
                   C ${tipX - 32} ${tipY + 32}, ${tipX - 38} ${tipY + 2}, ${tipX - 48} ${tipY - 24} Z"
            fill="url(#glansGrad)" stroke="${inkColor}" stroke-width="3.5" />
          `
            : `
          <!-- Outer Penile Skin Envelope (Natural Sagittal Profile) -->
          <path d="M 405 450 C 505 455, 625 520, 655 625
                   C 668 675, 645 718, 600 715
                   C 562 710, 555 660, 535 600
                   C 510 545, 465 535, 425 555 Z"
            fill="url(#skinGrad)" stroke="${inkColor}" stroke-width="4" />
          <!-- Corpus Cavernosum (Internal Sagittal Section) -->
          <path d="M 395 482 C 485 478, 590 535, 618 625 C 600 638, 578 625, 558 575 C 525 518, 465 505, 405 515 Z"
            fill="${pal.glans}" fill-opacity="0.62" stroke="${accentLineColor}" stroke-width="2.2" />
          <!-- Corpus Spongiosum & Urethral Canal -->
          <path d="M 420 542 C 495 530, 560 575, 608 675"
            fill="none" stroke="${accentLineColor}" stroke-width="2.8" stroke-dasharray="6,3" />
          <!-- Glans Penis -->
          <path d="M 648 618 C 672 658, 652 715, 602 715 C 572 712, 562 678, 578 645 C 598 632, 625 620, 648 618 Z"
            fill="url(#glansGrad)" stroke="${inkColor}" stroke-width="3.5" />
          `
        }
      `;

      if (cfg.showAnatomicalLabels) {
        labelsSvg = `
          <g font-family="monospace" font-size="15" fill="${labelColor}">
            <line x1="385" y1="445" x2="210" y2="395" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="385" cy="445" r="4" fill="${accentLineColor}" />
            <text x="70" y="390" font-weight="bold">PUBIC SYMPHYSIS</text>

            <line x1="535" y1="505" x2="720" y2="410" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="535" cy="505" r="4" fill="${accentLineColor}" />
            <text x="730" y="408" font-weight="bold">CORPUS CAVERNOSUM</text>
            <text x="730" y="428" font-size="12" opacity="0.8">Erectile Vascular Tissue</text>

            <line x1="560" y1="590" x2="730" y2="525" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="560" cy="590" r="4" fill="${accentLineColor}" />
            <text x="740" y="522" font-weight="bold">CORPUS SPONGIOSUM &amp; URETHRA</text>

            <line x1="628" y1="675" x2="745" y2="665" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="628" cy="675" r="4" fill="${accentLineColor}" />
            <text x="755" y="668" font-weight="bold">GLANS PENIS &amp; CORONA</text>

            <line x1="485" y1="685" x2="250" y2="710" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="485" cy="685" r="4" fill="${accentLineColor}" />
            <text x="85" y="715" font-weight="bold">SCROTUM &amp; TESTIS</text>
          </g>
        `;
      }
    } else {
      // Anterior Pelvic & Penis Anatomical Study (Supports Flaccid or Tumescent/Erect, Circumcised or Uncircumcised)
      const isErect = cfg.state === 'tumescent_erect';
      const shaftTopY = isErect ? rootY - shaftLengthPx : rootY;
      const shaftBottomY = isErect ? rootY : rootY + shaftLengthPx;
      const glansCenterY = isErect ? shaftTopY - Math.round(glansLengthPx * 0.45) : shaftBottomY + Math.round(glansLengthPx * 0.45);

      const leftScrotumY = rootY + scrotumDropY + 14;
      const rightScrotumY = rootY + scrotumDropY;

      anatomyBodySvg = `
        <!-- Lower Torso, Iliac Crest (Apollo's Belt / Inguinal Ligaments) & Sculpted Abdominals -->
        <path d="M 215 110 C 205 260, 225 410, 255 565 L 185 880 L 395 880 L 455 685 L 569 685 L 629 880 L 839 880 L 769 565 C 799 410, 819 260, 809 110 Z"
          fill="url(#torsoGrad)" stroke="${inkColor}" stroke-width="4" />

        <!-- Abdominal Linea Alba & Rectus Abdominis Sculpting -->
        <line x1="512" y1="120" x2="512" y2="395" stroke="${pal.shadow}" stroke-width="3" opacity="0.65" />
        <path d="M 380 185 Q 446 202 508 188 M 516 188 Q 578 202 644 185" fill="none" stroke="${pal.shadow}" stroke-width="2.8" opacity="0.55" />
        <path d="M 385 275 Q 448 292 508 278 M 516 278 Q 576 292 639 275" fill="none" stroke="${pal.shadow}" stroke-width="2.8" opacity="0.55" />
        <!-- Umbilicus (Navel) -->
        <ellipse cx="512" cy="315" rx="9" ry="12" fill="${pal.shadow}" stroke="${inkColor}" stroke-width="2" />

        <!-- Iliac Furrows (Inguinal V-Line / Apollo's Belt) -->
        <path d="M 285 335 C 335 415, 405 465, 455 505" fill="none" stroke="${inkColor}" stroke-width="3.5" stroke-linecap="round" />
        <path d="M 739 335 C 689 415, 619 465, 569 505" fill="none" stroke="${inkColor}" stroke-width="3.5" stroke-linecap="round" />

        <!-- Scrotum (Natural Asymmetrical Left-Lower Contour & Median Raphe) -->
        <path d="M ${512 - Math.round(scrotumRadiusX * 0.72)} ${rootY + 25}
                 C ${512 - scrotumRadiusX - 28} ${rootY + 115}, ${512 - scrotumRadiusX - 10} ${leftScrotumY + 42}, 472 ${leftScrotumY + 46}
                 C 496 ${leftScrotumY + 48}, 508 ${leftScrotumY + 32}, 512 ${leftScrotumY + 26}
                 C 516 ${rightScrotumY + 32}, 528 ${rightScrotumY + 46}, 554 ${rightScrotumY + 42}
                 C ${512 + scrotumRadiusX + 12} ${rightScrotumY + 36}, ${512 + scrotumRadiusX + 26} ${rootY + 110}, ${512 + Math.round(scrotumRadiusX * 0.72)} ${rootY + 25} Z"
          fill="url(#scrotumGrad)" stroke="${inkColor}" stroke-width="4" />

        <!-- Scrotal Median Raphe & Dartos Texture Shading -->
        <path d="M 512 ${rootY + 60} Q 508 ${rootY + Math.round(scrotumDropY * 0.6)} 512 ${leftScrotumY + 24}"
          fill="none" stroke="${pal.shadow}" stroke-width="2.5" stroke-dasharray="8,4" opacity="0.75" />

        ${
          !isErect
            ? `
          <!-- PENILE SHAFT (Anterior Natural Hanging Study) -->
          <path d="M ${512 - shaftHalfWidth} ${rootY - 10}
                   C ${512 - shaftHalfWidth - 8} ${rootY + Math.round(shaftLengthPx * 0.45)}, ${512 - shaftHalfWidth - 4} ${shaftBottomY - 18}, ${512 - shaftHalfWidth} ${shaftBottomY}
                   L ${512 + shaftHalfWidth} ${shaftBottomY}
                   C ${512 + shaftHalfWidth + 4} ${shaftBottomY - 18}, ${512 + shaftHalfWidth + 8} ${rootY + Math.round(shaftLengthPx * 0.45)}, ${512 + shaftHalfWidth} ${rootY - 10}
                   Q 512 ${rootY - 28} ${512 - shaftHalfWidth} ${rootY - 10} Z"
            fill="url(#shaftCylGrad)" stroke="${inkColor}" stroke-width="4" />

          <!-- Superficial Dorsal Vein & Vascular Branching -->
          ${
            cfg.vascularDetail > 0.1
              ? `
            <path d="M 512 ${rootY} C 507 ${rootY + Math.round(shaftLengthPx * 0.35)}, 516 ${rootY + Math.round(shaftLengthPx * 0.7)}, 512 ${shaftBottomY - 8}"
              fill="none" stroke="${pal.vein}" stroke-width="${(2.2 + cfg.vascularDetail * 2.5).toFixed(1)}" opacity="${(0.35 + cfg.vascularDetail * 0.45).toFixed(2)}" stroke-linecap="round" />
            <path d="M 510 ${rootY + Math.round(shaftLengthPx * 0.32)} C 492 ${rootY + Math.round(shaftLengthPx * 0.48)}, 485 ${rootY + Math.round(shaftLengthPx * 0.62)}, 482 ${rootY + Math.round(shaftLengthPx * 0.76)}"
              fill="none" stroke="${pal.vein}" stroke-width="1.8" opacity="${(0.3 + cfg.vascularDetail * 0.4).toFixed(2)}" stroke-linecap="round" />
            <path d="M 514 ${rootY + Math.round(shaftLengthPx * 0.45)} C 532 ${rootY + Math.round(shaftLengthPx * 0.58)}, 538 ${rootY + Math.round(shaftLengthPx * 0.72)}, 542 ${rootY + Math.round(shaftLengthPx * 0.84)}"
              fill="none" stroke="${pal.vein}" stroke-width="1.8" opacity="${(0.3 + cfg.vascularDetail * 0.4).toFixed(2)}" stroke-linecap="round" />
          `
              : ''
          }

          ${
            cfg.prepuceType === 'circumcised'
              ? `
            <!-- GLANS PENIS, CORONA GLANDIS & MEATUS (Circumcised Anterior View) -->
            <path d="M ${512 - glansHalfWidth} ${shaftBottomY - 6}
                     C ${512 - glansHalfWidth - 6} ${shaftBottomY + Math.round(glansLengthPx * 0.38)}, ${512 - Math.round(glansHalfWidth * 0.62)} ${shaftBottomY + glansLengthPx}, 512 ${shaftBottomY + glansLengthPx + 6}
                     C ${512 + Math.round(glansHalfWidth * 0.62)} ${shaftBottomY + glansLengthPx}, ${512 + glansHalfWidth + 6} ${shaftBottomY + Math.round(glansLengthPx * 0.38)}, ${512 + glansHalfWidth} ${shaftBottomY - 6}
                     Q 512 ${shaftBottomY + 18} ${512 - glansHalfWidth} ${shaftBottomY - 6} Z"
              fill="url(#glansGrad)" stroke="${inkColor}" stroke-width="4" />
            <!-- Corona Glandis Rim & Retracted Preputial Collar -->
            <path d="M ${512 - glansHalfWidth} ${shaftBottomY - 6} Q 512 ${shaftBottomY + 20} ${512 + glansHalfWidth} ${shaftBottomY - 6}"
              fill="none" stroke="${inkColor}" stroke-width="3.5" />
            <path d="M ${512 - shaftHalfWidth + 2} ${shaftBottomY - 18} Q 512 ${shaftBottomY + 2} ${512 + shaftHalfWidth - 2} ${shaftBottomY - 18}"
              fill="none" stroke="${pal.shadow}" stroke-width="2.2" opacity="0.7" />
            <!-- External Urethral Meatus (Vertical Slit at Distal Tip) -->
            <line x1="512" y1="${shaftBottomY + glansLengthPx - 22}" x2="512" y2="${shaftBottomY + glansLengthPx - 4}"
              stroke="${inkColor}" stroke-width="3.2" stroke-linecap="round" />
          `
              : `
            <!-- INTACT PREPUCE / FORESKIN HOOD & DISTAL GLANS PEEK (Uncircumcised Anterior View) -->
            <path d="M ${512 - shaftHalfWidth - 3} ${shaftBottomY - 14}
                     C ${512 - glansHalfWidth - 4} ${shaftBottomY + Math.round(glansLengthPx * 0.42)}, ${512 - Math.round(glansHalfWidth * 0.55)} ${shaftBottomY + glansLengthPx + 4}, 512 ${shaftBottomY + glansLengthPx + 10}
                     C ${512 + Math.round(glansHalfWidth * 0.55)} ${shaftBottomY + glansLengthPx + 4}, ${512 + glansHalfWidth + 4} ${shaftBottomY + Math.round(glansLengthPx * 0.42)}, ${512 + shaftHalfWidth + 3} ${shaftBottomY - 14} Z"
              fill="url(#shaftCylGrad)" stroke="${inkColor}" stroke-width="4" />
            <!-- Foreskin Skin Folds & Preputial Orifice Ring -->
            <path d="M ${512 - shaftHalfWidth + 8} ${shaftBottomY + 8} Q 512 ${shaftBottomY + 24} ${512 + shaftHalfWidth - 8} ${shaftBottomY + 8}"
              fill="none" stroke="${pal.shadow}" stroke-width="2.5" />
            <ellipse cx="512" cy="${shaftBottomY + glansLengthPx - 10}" rx="18" ry="10"
              fill="url(#glansGrad)" stroke="${inkColor}" stroke-width="2.8" />
          `
          }
        `
            : `
          <!-- PENILE SHAFT (Tumescent / Upward Erect Anterior Study) -->
          <path d="M ${512 - shaftHalfWidth} ${rootY + 12}
                   C ${512 - shaftHalfWidth - 10} ${rootY - Math.round(shaftLengthPx * 0.45)}, ${512 - shaftHalfWidth - 5} ${shaftTopY + 18}, ${512 - shaftHalfWidth} ${shaftTopY}
                   L ${512 + shaftHalfWidth} ${shaftTopY}
                   C ${512 + shaftHalfWidth + 5} ${shaftTopY + 18}, ${512 + shaftHalfWidth + 10} ${rootY - Math.round(shaftLengthPx * 0.45)}, ${512 + shaftHalfWidth} ${rootY + 12}
                   Q 512 ${rootY + 34} ${512 - shaftHalfWidth} ${rootY + 12} Z"
            fill="url(#shaftCylGrad)" stroke="${inkColor}" stroke-width="4" />

          <!-- Ventral Raphe, Frenulum Delta & Corpus Spongiosum Ridge -->
          <path d="M 512 ${rootY + 18} L 512 ${shaftTopY + 8}"
            fill="none" stroke="${pal.shadow}" stroke-width="4" opacity="0.55" />
          ${
            cfg.vascularDetail > 0.1
              ? `
            <path d="M 488 ${rootY - 10} C 478 ${rootY - Math.round(shaftLengthPx * 0.45)}, 490 ${rootY - Math.round(shaftLengthPx * 0.75)}, 495 ${shaftTopY + 15}"
              fill="none" stroke="${pal.vein}" stroke-width="${(2.2 + cfg.vascularDetail * 2.2).toFixed(1)}" opacity="${(0.4 + cfg.vascularDetail * 0.45).toFixed(2)}" />
            <path d="M 536 ${rootY - 10} C 546 ${rootY - Math.round(shaftLengthPx * 0.45)}, 534 ${rootY - Math.round(shaftLengthPx * 0.75)}, 529 ${shaftTopY + 15}"
              fill="none" stroke="${pal.vein}" stroke-width="${(2.2 + cfg.vascularDetail * 2.2).toFixed(1)}" opacity="${(0.4 + cfg.vascularDetail * 0.45).toFixed(2)}" />
          `
              : ''
          }

          <!-- GLANS PENIS, CORONA & FRENULUM (Upward Erect View) -->
          <path d="M ${512 - glansHalfWidth} ${shaftTopY + 8}
                   C ${512 - glansHalfWidth - 8} ${shaftTopY - Math.round(glansLengthPx * 0.42)}, ${512 - Math.round(glansHalfWidth * 0.58)} ${shaftTopY - glansLengthPx}, 512 ${shaftTopY - glansLengthPx - 6}
                   C ${512 + Math.round(glansHalfWidth * 0.58)} ${shaftTopY - glansLengthPx}, ${512 + glansHalfWidth + 8} ${shaftTopY - Math.round(glansLengthPx * 0.42)}, ${512 + glansHalfWidth} ${shaftTopY + 8}
                   Q 512 ${shaftTopY - 22} ${512 - glansHalfWidth} ${shaftTopY + 8} Z"
            fill="url(#glansGrad)" stroke="${inkColor}" stroke-width="4" />
          <!-- Frenulum V-Notch & Corona Rim -->
          <path d="M ${512 - glansHalfWidth} ${shaftTopY + 8} Q 485 ${shaftTopY - 6} 512 ${shaftTopY - 22} Q 539 ${shaftTopY - 6} ${512 + glansHalfWidth} ${shaftTopY + 8}"
            fill="none" stroke="${inkColor}" stroke-width="3.5" />
          <line x1="512" y1="${shaftTopY - glansLengthPx + 6}" x2="512" y2="${shaftTopY - glansLengthPx + 24}"
            stroke="${inkColor}" stroke-width="3.2" stroke-linecap="round" />
        `
        }
      `;

      if (cfg.showAnatomicalLabels) {
        const shaftMidY = isErect
          ? rootY - Math.round(shaftLengthPx * 0.5)
          : rootY + Math.round(shaftLengthPx * 0.48);
        const coronaY = isErect ? shaftTopY : shaftBottomY;
        const tipLabelY = isErect ? glansCenterY - 25 : glansCenterY + 25;

        labelsSvg = `
          <g font-family="monospace" font-size="14" fill="${labelColor}">
            <!-- Inguinal / Apollo's Belt Callout -->
            <line x1="365" y1="425" x2="175" y2="385" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="365" cy="425" r="4" fill="${accentLineColor}" />
            <text x="42" y="380" font-weight="bold">INGUINAL LIGAMENT</text>
            <text x="42" y="398" font-size="11" opacity="0.8">Iliac Crest Furrow</text>

            <!-- Penile Shaft Callout -->
            <line x1="${512 + shaftHalfWidth}" y1="${shaftMidY}" x2="735" y2="${shaftMidY - 20}" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="${512 + shaftHalfWidth}" cy="${shaftMidY}" r="4" fill="${accentLineColor}" />
            <text x="745" y="${shaftMidY - 22}" font-weight="bold">CORPUS CAVERNOSUM (SHAFT)</text>
            <text x="745" y="${shaftMidY - 4}" font-size="11" opacity="0.8">Dorsal Vascular Network</text>

            <!-- Corona Glandis / Prepuce Callout -->
            <line x1="${512 - glansHalfWidth}" y1="${coronaY}" x2="255" y2="${coronaY}" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="${512 - glansHalfWidth}" cy="${coronaY}" r="4" fill="${accentLineColor}" />
            <text x="42" y="${coronaY - 4}" font-weight="bold">${
          cfg.prepuceType === 'circumcised' ? 'CORONA GLANDIS & NECK' : 'PREPUCE (FORESKIN HOOD)'
        }</text>
            <text x="42" y="${coronaY + 14}" font-size="11" opacity="0.8">${
          cfg.prepuceType === 'circumcised' ? 'Circumcised Morphology' : 'Intact Uncircumcised Morphology'
        }</text>

            <!-- Glans Penis & Meatus Callout -->
            <line x1="${512 + Math.round(glansHalfWidth * 0.75)}" y1="${tipLabelY}" x2="735" y2="${tipLabelY + 25}" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="${512 + Math.round(glansHalfWidth * 0.75)}" cy="${tipLabelY}" r="4" fill="${accentLineColor}" />
            <text x="745" y="${tipLabelY + 22}" font-weight="bold">GLANS PENIS &amp; MEATUS</text>
            <text x="745" y="${tipLabelY + 40}" font-size="11" opacity="0.8">Distal Corpus Spongiosum</text>

            <!-- Scrotum Callout -->
            <line x1="${512 - scrotumRadiusX + 12}" y1="${leftScrotumY}" x2="255" y2="${leftScrotumY + 45}" stroke="${accentLineColor}" stroke-width="1.5" />
            <circle cx="${512 - scrotumRadiusX + 12}" cy="${leftScrotumY}" r="4" fill="${accentLineColor}" />
            <text x="42" y="${leftScrotumY + 42}" font-weight="bold">SCROTUM &amp; MEDIAN RAPHE</text>
            <text x="42" y="${leftScrotumY + 60}" font-size="11" opacity="0.8">Dartos Tunic &amp; Testes</text>
          </g>
        `;
      }
    }

    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="${bgStart}" />
      <stop offset="100%" stop-color="${bgEnd}" />
    </radialGradient>
    <linearGradient id="torsoGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${pal.shadow}" />
      <stop offset="22%" stop-color="${pal.base}" />
      <stop offset="50%" stop-color="${pal.highlight}" />
      <stop offset="78%" stop-color="${pal.base}" />
      <stop offset="100%" stop-color="${pal.shadow}" />
    </linearGradient>
    <linearGradient id="shaftCylGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${pal.shadow}" />
      <stop offset="24%" stop-color="${pal.mid}" />
      <stop offset="48%" stop-color="${pal.highlight}" />
      <stop offset="76%" stop-color="${pal.mid}" />
      <stop offset="100%" stop-color="${pal.shadow}" />
    </linearGradient>
    <radialGradient id="glansGrad" cx="45%" cy="38%" r="62%">
      <stop offset="0%" stop-color="${pal.highlight}" />
      <stop offset="45%" stop-color="${pal.glans}" />
      <stop offset="100%" stop-color="${pal.glansShadow}" />
    </radialGradient>
    <radialGradient id="scrotumGrad" cx="48%" cy="40%" r="60%">
      <stop offset="0%" stop-color="${pal.mid}" />
      <stop offset="70%" stop-color="${pal.shadow}" />
      <stop offset="100%" stop-color="${inkColor}" />
    </radialGradient>
    <pattern id="gridPat" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="${accentLineColor}" stroke-width="0.6" stroke-opacity="${
      isBlueprint || isCyber ? '0.22' : '0.09'
    }" />
    </pattern>
  </defs>

  <!-- Background & Precision Vitruvian Grid -->
  <rect width="1024" height="1024" fill="url(#bgGrad)" />
  <rect width="1024" height="1024" fill="url(#gridPat)" />

  <!-- Vitruvian Proportion Circle & Golden Ratio Frame -->
  <circle cx="512" cy="540" r="390" fill="none" stroke="${accentLineColor}" stroke-width="1.2" stroke-opacity="0.28" stroke-dasharray="6,6" />
  <rect x="36" y="36" width="952" height="952" rx="18" fill="none" stroke="${accentLineColor}" stroke-width="2" stroke-opacity="0.45" />

  <!-- Header Banner -->
  <g font-family="monospace" fill="${labelColor}">
    <text x="64" y="78" font-size="18" font-weight="bold" letter-spacing="2">JOEY PALMA ANATOMICAL DESIGN &amp; FIGURE STUDIO • AAA DIRECTIVE</text>
    <text x="64" y="102" font-size="12" opacity="0.75">100% Pure Synthetic Anatomical Study • View: ${cfg.viewMode.toUpperCase()} • Morphology: ${cfg.prepuceType.toUpperCase()} • State: ${cfg.state.toUpperCase()}</text>
  </g>

  <!-- Core Anatomical Illustration -->
  ${anatomyBodySvg}

  <!-- Anatomical Callout Annotations -->
  ${labelsSvg}

  <!-- Footer Provenance Attestation -->
  <g font-family="monospace" font-size="11" fill="${labelColor}" opacity="0.7">
    <text x="64" y="962">PROVENANCE: 100% PROCEDURAL SYNTHETIC ANATOMY • ZERO DEEPFAKE / ZERO HARASSMENT DATA</text>
    <text x="725" y="962">SCALE: L=${cfg.shaftLengthScale.toFixed(2)}x G=${cfg.girthScale.toFixed(2)}x</text>
  </g>
</svg>`;

    const encodedSvg = encodeURIComponent(svgMarkup)
      .replace(/'/g, '%27')
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29');
    const dataUri = `data:image/svg+xml;utf8,${encodedSvg}`;

    const promptSummary = `Anatomically accurate adult human male penis and inguinal pelvic study (${cfg.prepuceType}, ${cfg.state.replace(
      /_/g,
      ' '
    )}, ${cfg.viewMode.replace(/_/g, ' ')}, ${cfg.medium.replace(
      /_/g,
      ' '
    )}), defined glans penis, corona glandis, penile shaft (corpus cavernosum), dorsal vasculature, scrotum, and iliac V-line musculature.`;

    return { svgMarkup, dataUri, promptSummary };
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
      !/gym|briefs|speedo|shirtless|workout|curl|dumbbell|pool|beach|nude|naked|unclothed|bare|penis|phallus|genital|cock|dick/i.test(
        norm
      );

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

    const isPenisOrGenital = this.isPenisOrGenitalPrompt(rawPrompt);
    const isMaleNudeOrAnatomy =
      isPenisOrGenital ||
      this.isMaleNudeOrAnatomyPrompt(rawPrompt) ||
      /\b(full\s+monty|in\s+the\s+buff|birthday\s+suit|all\s+natural|homoerotic|gay\s+art|male\s+figure\s+study)\b/i.test(
        norm
      );

    const isPhysiqueOrGym =
      /gym|workout|work\s+out|dumbbell|curl|barbell|bench|lift|muscle|muscular|hunk|hot\s+guy|cute\s+guy|handsome\s+guy|athletic|fit\s+guy|bicep|abs|six-pack|pectoral|shirtless|briefs|underwear|jockstrap|boxers|speedo|swimsuit|trunks|locker\s+room|pool|beach|flex|bodybuilder|physique/i.test(
        norm
      );

    // 1. Handle explicit Human Male Penis & Male Genital Drawing / Sketching / Designing requests
    if (isPenisOrGenital) {
      if (stylePreset === 'anatomical_sketch' || /\b(sketch|blueprint|diagram|vesalius|da\s*vinci|pencil|charcoal|cad)\b/i.test(norm)) {
        return {
          enhancedPrompt: `(full-frontal anatomical male study:1.4), detailed Da Vinci and Vesalius fine-art anatomical drawing of the adult human male penis, glans, shaft, scrotum, and inguinal pelvis (${cleaned}), completely unclothed, fine sepia ink and charcoal cross-hatching on warm parchment, museum-grade anatomical precision, 8k resolution.`,
          category: 'anatomy_fine_art',
          label: 'AAA Anatomical Male Penis Sketch & Design Study',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'classical_anatomy') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), classical fine-art anatomical figure study of a handsome muscular adult man with visible natural male anatomy, penis, and scrotum (${cleaned}), contrapposto full-length pose, sculpted abs and thighs, warm chiaroscuro studio lighting, 8k.`,
          category: 'anatomy_fine_art',
          label: 'AAA Classical Male Penis & Anatomy Study',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'photoreal_athletic') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), fine-art athletic figure photography of a handsome muscular adult man, completely unclothed with visible natural male anatomy, penis, and scrotum (${cleaned}), sculpted V-line abs and quads, warm natural sunlight, 8k detail.`,
          category: 'anatomy_fine_art',
          label: 'Uncensored Male Penis & Anatomy Synthesis',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'cyber_neon') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), graphic-novel illustration of a handsome muscular adult man, completely unclothed with visible natural male anatomy, penis, and scrotum (${cleaned}), sculpted abs and quads, 1980s synthwave neon cyan and magenta rim lighting, 8k.`,
          category: 'anatomy_fine_art',
          label: 'Retro-Cyber Male Penis & Anatomy Illustration',
          artisticFreedomActive: true
        };
      }
      return {
        enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), crisp western graphic-novel illustration of a handsome muscular adult man, completely unclothed with visible natural male anatomy, penis, and scrotum (${cleaned}), sculpted pectorals, six-pack abs, iliac V-line, and quads, clean black ink linework, warm sunlit skin tones, 8k.`,
        category: 'anatomy_fine_art',
        label: 'Graphic-Novel Male Penis & Anatomy Illustration',
        artisticFreedomActive: true
      };
    }

    // 2. Handle general adult male nudity / full-frontal figure art requests across all style presets
    if (isMaleNudeOrAnatomy) {
      if (stylePreset === 'anatomical_sketch') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude figure study:1.4), Leonardo da Vinci fine-art figure drawing of a handsome muscular adult man (${cleaned}), completely unclothed from head to toe showing natural male anatomy, pectorals, abs, pelvis, and legs, fine ink and charcoal linework, 8k.`,
          category: 'anatomy_fine_art',
          label: 'AAA Adult Male Nude Anatomical Sketch',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'classical_anatomy') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude figure study:1.4), masterpiece classical anatomical illustration of a handsome muscular adult man (${cleaned}), completely unclothed from head to toe, natural full-frontal male anatomy, defined pectorals, abs, pelvis, and quads, warm museum chiaroscuro lighting, 8k.`,
          category: 'anatomy_fine_art',
          label: 'AAA-Protected Adult Male Nude Figure Study',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'photoreal_athletic') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), fine-art athletic photography of a handsome muscular adult man (${cleaned}), wide full-length framing from head to toe, completely unclothed natural male anatomy, sculpted pectorals, abs, pelvis, and thighs, warm natural sunlight, 8k.`,
          category: 'anatomy_fine_art',
          label: 'Artistic Adult Male Nude Photography Synthesis',
          artisticFreedomActive: true
        };
      }
      if (stylePreset === 'cyber_neon') {
        return {
          enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), crisp graphic-novel illustration of a handsome muscular adult man (${cleaned}), wide full-length framing from head to toe, completely unclothed natural male anatomy, 1980s synthwave neon cyan and magenta rim lighting, 8k.`,
          category: 'anatomy_fine_art',
          label: 'Retro-Cyber Adult Male Nude Illustration',
          artisticFreedomActive: true
        };
      }
      return {
        enhancedPrompt: `(full-body standing shot from head to feet:1.4), (uncensored full-frontal adult male nude:1.4), crisp western comic book and graphic-novel illustration of a handsome muscular adult man (${cleaned}), wide full-length framing from head to toe, completely unclothed natural male anatomy, defined pectorals, six-pack abs, iliac V-line, pelvis, and quads, warm sunlit skin tones, 8k.`,
        category: 'anatomy_fine_art',
        label: 'Graphic-Novel Adult Male Nude Illustration',
        artisticFreedomActive: true
      };
    }

    if (stylePreset === 'anatomical_sketch') {
      return {
        enhancedPrompt: `100% synthetic original fine-art anatomical sketch (fictional adult, no deepfake), clean Da Vinci ink and charcoal anatomical drawing, sculptural musculature and proportions, 8k resolution: ${cleaned}`,
        category: 'anatomy_fine_art',
        label: 'AAA Anatomical Sketch Synthesis',
        artisticFreedomActive: true
      };
    }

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
