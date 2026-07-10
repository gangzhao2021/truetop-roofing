import { useEffect, useRef, useState } from 'react';
import CheckCircle from 'lucide-react/dist/esm/icons/circle-check-big.js';
import type { Language, SiteCopy } from '../content';

const MAX_IMAGE_COUNT = 5;
const MAX_TOTAL_IMAGE_BYTES = 3 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);

type FormData = {
  name: string;
  phone: string;
  email: string;
  message: string;
  website: string;
};

type EmailAttachment = {
  filename: string;
  content: string;
  contentType: string;
};

type ContactFormProps = {
  language: Language;
  copy: SiteCopy['contact']['form'];
};

type TurnstileApi = {
  render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void }) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const EMPTY_FORM: FormData = { name: '', phone: '', email: '', message: '', website: '' };

function inferContentType(file: File) {
  if (file.type) return file.type.toLowerCase();
  const extension = file.name.split('.').pop()?.toLowerCase();
  return extension === 'jpg' || extension === 'jpeg'
    ? 'image/jpeg'
    : extension === 'png'
      ? 'image/png'
      : extension === 'webp'
        ? 'image/webp'
        : extension === 'heic'
          ? 'image/heic'
          : extension === 'heif'
            ? 'image/heif'
            : 'application/octet-stream';
}

function readFileAsAttachment(file: File): Promise<EmailAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result || '');
      resolve({
        filename: file.name,
        content: result.includes(',') ? result.split(',')[1] : result,
        contentType: inferContentType(file),
      });
    };

    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function ContactForm({ language, copy }: ContactFormProps) {
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM);
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string>();
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  useEffect(() => {
    if (!turnstileSiteKey) return;

    let cancelled = false;
    const renderWidget = () => {
      if (cancelled || !window.turnstile || !turnstileContainerRef.current || turnstileWidgetRef.current) return;
      turnstileWidgetRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: turnstileSiteKey,
        callback: setTurnstileToken,
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
    if (window.turnstile) {
      renderWidget();
    } else {
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstileScript = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', renderWidget);
    }

    return () => {
      cancelled = true;
      script?.removeEventListener('load', renderWidget);
      if (turnstileWidgetRef.current && window.turnstile) window.turnstile.remove(turnstileWidgetRef.current);
      turnstileWidgetRef.current = undefined;
    };
  }, [turnstileSiteKey]);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const handleFiles = (files: File[]) => {
    if (files.length > MAX_IMAGE_COUNT) {
      setNotice({ kind: 'error', message: copy.tooManyImages });
      return;
    }

    if (files.some((file) => !ALLOWED_IMAGE_TYPES.has(inferContentType(file)))) {
      setNotice({ kind: 'error', message: copy.invalidType });
      return;
    }

    if (files.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_IMAGE_BYTES) {
      setNotice({ kind: 'error', message: copy.imagesTooLarge });
      return;
    }

    setNotice(null);
    setImages(files);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setNotice(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);

    try {
      const attachments = await Promise.all(images.map(readFileAsAttachment));
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, attachments, turnstileToken }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error('Contact request failed');

      setFormData(EMPTY_FORM);
      setImages([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setNotice({ kind: 'success', message: copy.success });
    } catch (error) {
      console.error('Form submission error:', error);
      setNotice({ kind: 'error', message: copy.error });
    } finally {
      window.clearTimeout(timeout);
      if (turnstileWidgetRef.current) window.turnstile?.reset(turnstileWidgetRef.current);
      if (turnstileSiteKey) setTurnstileToken('');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8 lg:p-12" noValidate={false}>
      <h3 className="text-2xl font-bold text-gray-900">{copy.title}</h3>

      {notice ? (
        <div
          className={`flex items-start gap-3 rounded-lg border p-4 ${notice.kind === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`}
          role={notice.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          aria-atomic="true"
        >
          {notice.kind === 'success' ? <CheckCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> : null}
          <div className="min-w-0 flex-1">
            {notice.kind === 'success' ? <p className="font-semibold">{copy.successTitle}</p> : null}
            <p className="text-sm">{notice.message}</p>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="rounded p-1 hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-sky-500" aria-label={copy.close}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-gray-700">{copy.name}</label>
          <input id="contact-name" name="name" type="text" required autoComplete="name" maxLength={80} value={formData.name} onChange={(event) => updateField('name', event.target.value)} className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder={copy.namePlaceholder} />
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-medium text-gray-700">{copy.phone}</label>
          <input id="contact-phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" maxLength={40} value={formData.phone} onChange={(event) => updateField('phone', event.target.value)} className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder={copy.phonePlaceholder} />
        </div>
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-gray-700">{copy.email}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" spellCheck={false} maxLength={254} value={formData.email} onChange={(event) => updateField('email', event.target.value)} className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder={copy.emailPlaceholder} />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-gray-700">{copy.message}</label>
        <textarea id="contact-message" name="message" required maxLength={4000} value={formData.message} onChange={(event) => updateField('message', event.target.value)} rows={5} className="w-full resize-y rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder={copy.messagePlaceholder} />
      </div>

      <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={formData.website} onChange={(event) => updateField('website', event.target.value)} />
      </div>

      <div>
        <label htmlFor="file-upload" className="mb-2 block text-sm font-medium text-gray-700">{copy.images}</label>
        <input ref={fileInputRef} id="file-upload" type="file" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif" multiple aria-describedby="image-upload-help" onChange={(event) => handleFiles(Array.from(event.target.files || []))} className="sr-only" />
        <label htmlFor="file-upload" className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 transition hover:bg-gray-100 focus-within:ring-2 focus-within:ring-sky-500">
          <span className="min-w-0 truncate text-sm text-gray-700">{images.length ? `${images.length} ${language === 'zh' ? '张图片已选择' : 'image(s) selected'}` : copy.noFileChosen}</span>
          <span className="shrink-0 rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-white">{copy.chooseFiles}</span>
        </label>
        <p id="image-upload-help" className="mt-1.5 text-xs text-gray-500">{copy.imagesHelper}</p>
        {images.length ? (
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={copy.images}>
            {images.map((image) => <li key={`${image.name}-${image.lastModified}`} className="max-w-full truncate rounded bg-sky-50 px-2 py-1 text-xs text-sky-700">{image.name}</li>)}
          </ul>
        ) : null}
      </div>

      {turnstileSiteKey ? <div ref={turnstileContainerRef} className="min-h-[65px]" /> : null}

      <button type="submit" disabled={isSubmitting || Boolean(turnstileSiteKey && !turnstileToken)} className="w-full rounded-lg bg-sky-500 py-4 font-semibold text-white shadow-lg transition hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-400">
        {isSubmitting ? copy.sending : copy.submit}
      </button>
    </form>
  );
}
