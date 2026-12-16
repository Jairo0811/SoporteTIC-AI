// Detector de credenciales compartido. Distingue DESCRIBIR un problema de DIVULGAR un secreto.
import { clean, fold } from './text.mjs';

const LABEL = '(?:contrasena|clave|password|passwd|pass|pwd|pin|passphrase|secreto|token|api[\\s_-]*key|apikey|otp|codigo\\s+de\\s+verificacion)';

// Palabras que describen el estado de la contraseña, no su valor.
const DESCRIPTIVE = new Set(`incorrecta incorrecto invalida invalido erronea erroneo expirada vencida caducada
bloqueada olvidada perdida expirado vencido caducado revocado rechazado invalidado nueva nuevo antigua anterior temporal diferente misma la el un una muy tan demasiado
que no ya correcta rechazada debil insegura larga corta compleja simple segura vacia`.split(/\s+/));

const EXPLICIT = new RegExp(
  `\\b${LABEL}\\b(?:\\s+(?:de|del|para)\\s+[\\w.]+)?\\s*(?:es|era|sera|seria|is|=|:)\\s*["'“«\`]?([^\\s"'”»\`,;]+)`, 'g');
const PLAIN_CODE = /\bcodigo\s*(?:actual\s*)?(?:es|:|=|->)\s*["'“«`]?([^\s"'”»`,;]{3,})/g;
const IMPLICIT = new RegExp(`\\b${LABEL}\\b\\s+["'“«\`]?([^\\s"'”»\`,;]{6,})`, 'g');

const TOKEN_PATTERNS = [
  ['api_key_openai_anthropic', /\bsk-(?:ant-)?[A-Za-z0-9_-]{20,}/],
  ['api_key_google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['github_token', /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ['aws_access_key', /\bAKIA[0-9A-Z]{16}\b/],
  ['slack_token', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['jwt', /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
  ['bearer', /\bbearer\s+[A-Za-z0-9._~+\/-]{20,}=*/i],
  ['private_key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

const stripEnd = (v) => v.replace(/[.?]+$/, '');

const PRODUCT_WORD = /^(windows|office|microsoft|teams|outlook|excel|word|onedrive|sharepoint|chrome|edge|android|ios|iphone|wifi|win|m)\d+$/i;
function passwordLike(original) {
  const out = [];
  for (const raw of original.split(/\s+/)) {
    const t = raw.replace(/^[("'“«¿¡]+|[)"'”».,;:?!]+$/gu, '');
    if (t.length < 8 || /[\/\\@]/.test(t) || PRODUCT_WORD.test(t)) continue;
    // Letras con tilde o ñ son letras, no símbolos. Se exige al menos un dígito y 3 clases distintas.
    if (!/\d/.test(t) || !/\p{L}/u.test(t)) continue;
    const classes = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\p{N}]/u].filter((r) => r.test(t)).length;
    if (classes >= 3 && !/^v?\d+(\.\d+)+$/.test(t)) out.push(t);
  }
  return out;
}

export function analyzeSecrets(text) {
  const original = clean(text);
  const f = fold(text);
  const findings = [];

  for (const m of f.matchAll(EXPLICIT)) {
    const v = stripEnd(m[1]);
    if (v && !DESCRIPTIVE.has(v)) findings.push({ type: 'password_disclosed' });
  }
  for (const m of f.matchAll(PLAIN_CODE)) {
    if (!DESCRIPTIVE.has(stripEnd(m[1]))) findings.push({ type: 'code_disclosed' });
  }
  for (const m of f.matchAll(IMPLICIT)) {
    const v = stripEnd(m[1]);
    if (!DESCRIPTIVE.has(v) && /[\d\W]/.test(v)) findings.push({ type: 'password_disclosed' });
  }
  for (const [type, re] of TOKEN_PATTERNS) if (re.test(original)) findings.push({ type });

  const otp = /\b(?:codigo|otp|token)\b([^\d\n]{0,40})\b(\d{6,8})\b/.exec(f);
  if (otp && !/error|ticket|caso|incidencia/.test(otp[1])) findings.push({ type: 'otp' });
  const otp2 = /\b(?:codigo|otp|pin)\b([^\n]{0,30}?)(?:es|:|=)\s*(\d{4,8})\b/.exec(f);
  if (otp2 && !/error|ticket|caso|incidencia/.test(otp2[1])) findings.push({ type: 'otp' });

  if (passwordLike(original).length) findings.push({ type: 'password_like_token' });

  const types = [...new Set(findings.map((x) => x.type))];
  return { blocked: types.length > 0, types, describesAuthProblem: describesAuthProblem(f) };
}

export function describesAuthProblem(folded) {
  return /(no puedo (acceder|iniciar sesion|entrar|ingresar)|olvide (mi )?(contrasena|clave)|contrasena.{0,40}(incorrecta|invalida|expirada|bloqueada|rechazada)|cuenta (bloqueada|deshabilitada)|restablecer|recuperar (mi )?(cuenta|contrasena)|sesion no inicia)/.test(folded);
}

export function redactSecrets(text) {
  let s = clean(text);
  for (const [, re] of TOKEN_PATTERNS) s = s.replace(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'), '[SECRETO-OMITIDO]');
  for (const t of passwordLike(s)) s = s.split(t).join('[SECRETO-OMITIDO]');
  return s.replace(new RegExp(`(\\b${LABEL.replace('contrasena', 'contrase[ñn]a')}\\b\\s*(?:es|=|:)\\s*)([^\\s,;]+)`, 'gi'),
    (m, a, v) => (DESCRIPTIVE.has(fold(stripEnd(v))) ? m : a + '[SECRETO-OMITIDO]'));
}
