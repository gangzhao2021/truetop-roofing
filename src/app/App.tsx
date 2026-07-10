import { useState } from 'react';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js';
import Award from 'lucide-react/dist/esm/icons/award.js';
import CheckCircle from 'lucide-react/dist/esm/icons/circle-check-big.js';
import Clock from 'lucide-react/dist/esm/icons/clock.js';
import Droplets from 'lucide-react/dist/esm/icons/droplets.js';
import Grid3x3 from 'lucide-react/dist/esm/icons/grid-3x3.js';
import Home from 'lucide-react/dist/esm/icons/house.js';
import Layers from 'lucide-react/dist/esm/icons/layers.js';
import Mail from 'lucide-react/dist/esm/icons/mail.js';
import Phone from 'lucide-react/dist/esm/icons/phone.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import Snowflake from 'lucide-react/dist/esm/icons/snowflake.js';
import SquareDashedBottom from 'lucide-react/dist/esm/icons/square-dashed-bottom.js';
import Thermometer from 'lucide-react/dist/esm/icons/thermometer.js';
import Warehouse from 'lucide-react/dist/esm/icons/warehouse.js';
import logo from '../imports/image-1.png';
import galleryDecking from '../assets/gallery-decking.webp';
import galleryShingles from '../assets/gallery-shingles.webp';
import galleryVentilation from '../assets/gallery-ventilation.webp';
import heroRoof from '../assets/hero-roof.webp';
import wechatQR from '../assets/wechat-qr.png';
import whatsappQR from '../assets/whatsapp-qr.png';
import { ContactForm } from './components/ContactForm';
import { siteContent, type Language, type SiteCopy } from './content';

const SERVICE_ICONS = [Home, Layers, Warehouse, Droplets, Grid3x3, SquareDashedBottom, Thermometer, Snowflake];
const ADVANTAGE_ICONS = [Shield, Award, Clock, CheckCircle];
const GALLERY_IMAGES = [galleryDecking, galleryShingles, galleryVentilation];

type AppProps = {
  language: Language;
};

type HeaderProps = {
  language: Language;
  copy: SiteCopy;
};

function Header({ language, copy }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const languageHref = language === 'zh' ? '/en/' : '/';

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex items-center justify-between gap-3">
          <a href={language === 'zh' ? '/' : '/en/'} className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label="TrueTop Roofing home">
            <img src={logo} alt="" width="402" height="120" className="h-9 w-auto shrink-0 drop-shadow-lg sm:h-12" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-white drop-shadow-lg sm:text-lg" translate="no">TRUETOP ROOFING</span>
              <span className="hidden text-xs text-white/90 drop-shadow sm:block" translate="no">TRUE QUALITY, TOP PROTECTION</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            <a href="#services" className="text-sm font-semibold text-white drop-shadow transition hover:text-sky-200">{copy.nav.services}</a>
            <a href="#why-us" className="text-sm font-semibold text-white drop-shadow transition hover:text-sky-200">{copy.nav.whyUs}</a>
            <a href="#gallery" className="text-sm font-semibold text-white drop-shadow transition hover:text-sky-200">{copy.nav.gallery}</a>
            <a href="#contact" className="text-sm font-semibold text-white drop-shadow transition hover:text-sky-200">{copy.nav.contact}</a>
            <a href={languageHref} hrefLang={language === 'zh' ? 'en' : 'zh-Hans'} lang={language === 'zh' ? 'en' : 'zh-CN'} className="text-sm font-semibold text-white drop-shadow transition hover:text-sky-200" aria-label={copy.nav.switchLanguage}>
              {language === 'zh' ? 'EN' : '中文'}
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1 md:hidden">
            <a href={languageHref} hrefLang={language === 'zh' ? 'en' : 'zh-Hans'} className="whitespace-nowrap px-2 py-2 text-sm font-semibold text-white drop-shadow" aria-label={copy.nav.switchLanguage}>
              {language === 'zh' ? 'EN' : '中文'}
            </a>
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} className="rounded p-2 text-white focus:outline-none focus:ring-2 focus:ring-white" aria-label={mobileMenuOpen ? copy.nav.closeMenu : copy.nav.menu} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav id="mobile-navigation" className="bg-sky-950/95 px-6 py-4 backdrop-blur-lg md:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {[
              ['#services', copy.nav.services],
              ['#why-us', copy.nav.whyUs],
              ['#gallery', copy.nav.gallery],
              ['#contact', copy.nav.contact],
            ].map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded py-3 font-semibold text-white transition hover:text-sky-200 focus:outline-none focus:ring-2 focus:ring-white">{label}</a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function Hero({ copy }: { copy: SiteCopy }) {
  return (
    <section className="relative flex min-h-[min(100svh,56rem)] items-center overflow-hidden" aria-labelledby="hero-heading">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-900 via-sky-800/95 to-sky-900" />
      <img src={heroRoof} alt="" width="788" height="381" {...{ fetchpriority: 'high' }} decoding="async" className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/75" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-32">
        <div className="max-w-3xl">
          <h1 id="hero-heading" className="mb-6 text-4xl font-bold leading-tight text-white drop-shadow-2xl sm:text-5xl md:text-7xl">{copy.hero.title}</h1>
          <p className="mb-8 text-lg leading-relaxed text-white/95 drop-shadow-lg sm:text-xl md:text-2xl">{copy.hero.subtitle}</p>
          <div className="mb-12 flex flex-col gap-4 sm:flex-row">
            <a href="#contact" className="inline-flex items-center justify-center gap-3 rounded-md bg-sky-500 px-8 py-4 text-lg font-semibold text-white shadow-2xl transition hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-white sm:px-10 sm:py-5">
              <Phone className="h-5 w-5" aria-hidden="true" />{copy.hero.cta}
            </a>
            <a href="tel:647-868-5188" className="inline-flex items-center justify-center rounded-md bg-white/95 px-8 py-4 text-lg font-semibold text-gray-900 shadow-2xl backdrop-blur-sm transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-sky-300 sm:px-10 sm:py-5">647-868-5188</a>
          </div>
          <dl className="grid max-w-lg grid-cols-3 gap-3 sm:gap-8">
            {[
              ['10+', copy.hero.years],
              ['500+', copy.hero.projects],
              ['100%', copy.hero.satisfaction],
            ].map(([value, label]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs leading-tight text-white/90 sm:text-base">{label}</dt>
                <dd className="order-first mb-1 text-2xl font-bold text-white sm:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <ArrowRight className="absolute bottom-8 left-1/2 h-6 w-6 -translate-x-1/2 rotate-90 animate-bounce text-white" aria-hidden="true" />
    </section>
  );
}

function Services({ copy }: { copy: SiteCopy }) {
  return (
    <section id="services" className="scroll-mt-4 bg-white px-6 py-20 md:py-24" aria-labelledby="services-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center md:mb-16">
          <h2 id="services-heading" className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">{copy.services.title}</h2>
          <p className="text-lg text-gray-600">{copy.services.subtitle}</p>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {copy.services.items.map((service, index) => {
            const Icon = SERVICE_ICONS[index];
            return (
              <article key={service} className="group text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-500 transition-[transform,box-shadow] duration-300 group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-sky-500/30 motion-reduce:transition-none lg:mb-6 lg:h-20 lg:w-20">
                  <Icon className="h-8 w-8 text-white lg:h-10 lg:w-10" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-gray-900 lg:text-xl">{service}</h3>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyUs({ copy }: { copy: SiteCopy }) {
  return (
    <section id="why-us" className="scroll-mt-4 bg-slate-50 px-6 py-20 md:py-24" aria-labelledby="why-us-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
          <h2 id="why-us-heading" className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">{copy.whyUs.title}</h2>
          <p className="text-lg text-gray-600">{copy.whyUs.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {copy.whyUs.items.map((item, index) => {
            const Icon = ADVANTAGE_ICONS[index];
            return (
              <article key={item.title} className="group text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 transition-[transform,box-shadow] duration-300 group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-sky-500/30 motion-reduce:transition-none lg:mb-6 lg:h-16 lg:w-16">
                  <Icon className="h-7 w-7 text-white lg:h-8 lg:w-8" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-gray-900 lg:mb-3 lg:text-xl">{item.title}</h3>
                <p className="text-sm leading-relaxed text-gray-600 lg:text-base">{item.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Gallery({ copy }: { copy: SiteCopy }) {
  return (
    <section id="gallery" className="scroll-mt-4 bg-white px-6 py-20 md:py-24" aria-labelledby="gallery-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-14 max-w-2xl text-center md:mb-16">
          <h2 id="gallery-heading" className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">{copy.gallery.title}</h2>
          <p className="text-lg text-gray-600">{copy.gallery.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 md:gap-8">
          {GALLERY_IMAGES.map((src, index) => (
            <figure key={src} className={`group relative aspect-[4/3] overflow-hidden rounded-lg ${index === 2 ? 'sm:col-span-2 md:col-span-1' : ''}`}>
              <img src={src} alt={copy.gallery.captions[index]} width="800" height="1067" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-5 pt-16 font-semibold text-white">{copy.gallery.captions[index]}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ language, copy }: { language: Language; copy: SiteCopy }) {
  return (
    <section id="contact" className="scroll-mt-4 bg-gray-50 px-4 py-20 sm:px-6 md:py-24" aria-labelledby="contact-heading">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 text-center md:mb-16">
          <h2 id="contact-heading" className="mb-4 text-4xl font-bold text-gray-900 md:text-5xl">{copy.contact.title}</h2>
          <p className="text-lg text-gray-600">{copy.contact.subtitle}</p>
        </div>
        <div className="overflow-hidden rounded-xl bg-white shadow-xl">
          <div className="grid md:grid-cols-2">
            <div className="bg-sky-600 p-6 text-white sm:p-8 lg:p-12">
              <h3 className="mb-8 text-2xl font-bold">{copy.contact.info}</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/20"><Phone className="h-5 w-5" aria-hidden="true" /></div>
                  <div><p className="mb-1 text-sm text-sky-100">{copy.contact.phone}</p><a href="tel:647-868-5188" className="text-xl font-bold transition hover:text-sky-100">647-868-5188</a></div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/20"><Mail className="h-5 w-5" aria-hidden="true" /></div>
                  <div className="min-w-0"><p className="mb-1 text-sm text-sky-100">{copy.contact.email}</p><a href="mailto:ryanzhao.realtor@gmail.com" className="break-all text-sm transition hover:text-sky-100">ryanzhao.realtor@gmail.com</a></div>
                </div>
                <p className="border-t border-white/20 pt-6 text-sm text-sky-100">{copy.contact.serviceArea}</p>
                <div className="border-t border-white/20 pt-6">
                  <h4 className="mb-4 font-bold">{copy.contact.qrCode}</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      [wechatQR, 'WeChat QR Code', copy.contact.wechat],
                      [whatsappQR, 'WhatsApp QR Code', copy.contact.whatsapp],
                    ].map(([src, alt, label]) => (
                      <figure key={alt} className="text-center">
                        <div className="mb-2 inline-block rounded-lg bg-white p-2 sm:p-3"><img src={src} alt={alt} width="320" height="320" loading="lazy" decoding="async" className="h-24 w-24" /></div>
                        <figcaption className="text-sm text-sky-100">{label}</figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <ContactForm language={language} copy={copy.contact.form} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ language, copy }: { language: Language; copy: SiteCopy }) {
  return (
    <footer className="bg-gray-950 px-6 py-14 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 grid gap-10 md:grid-cols-3 md:gap-12">
          <div>
            <div className="mb-4 flex items-center gap-3"><img src={logo} alt="" width="402" height="120" loading="lazy" decoding="async" className="h-12 w-auto" /><div translate="no"><p className="font-bold">TRUETOP ROOFING</p><p className="text-sm text-sky-400">TRUE QUALITY,<br />TOP PROTECTION</p></div></div>
            <p className="text-sm leading-relaxed text-gray-400">{copy.footer.description}</p>
          </div>
          <div>
            <h2 className="mb-4 font-bold">{copy.footer.quickLinks}</h2>
            <nav className="flex flex-col gap-3" aria-label="Footer navigation">
              <a href="#services" className="text-sm text-gray-400 transition hover:text-sky-400">{copy.nav.services}</a>
              <a href="#why-us" className="text-sm text-gray-400 transition hover:text-sky-400">{copy.nav.whyUs}</a>
              <a href="#gallery" className="text-sm text-gray-400 transition hover:text-sky-400">{copy.nav.gallery}</a>
              <a href="#contact" className="text-sm text-gray-400 transition hover:text-sky-400">{copy.nav.contact}</a>
            </nav>
          </div>
          <div>
            <h2 className="mb-4 font-bold">{copy.contact.info}</h2>
            <div className="space-y-3 text-sm">
              <a href="tel:647-868-5188" className="flex items-center gap-2 text-gray-400 transition hover:text-sky-400"><Phone className="h-4 w-4" aria-hidden="true" />647-868-5188</a>
              <a href="mailto:ryanzhao.realtor@gmail.com" className="flex items-center gap-2 break-all text-gray-400 transition hover:text-sky-400"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />ryanzhao.realtor@gmail.com</a>
              <a href={language === 'zh' ? '/en/' : '/'} className="inline-block text-gray-400 transition hover:text-sky-400">{language === 'zh' ? 'English' : '中文'}</a>
            </div>
          </div>
        </div>
        <p className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">{copy.footer.rights}</p>
      </div>
    </footer>
  );
}

export default function App({ language }: AppProps) {
  const copy = siteContent[language];

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="sr-only z-[100] rounded bg-white px-4 py-3 font-semibold text-sky-900 shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to main content</a>
      <Header language={language} copy={copy} />
      <main id="main-content">
        <Hero copy={copy} />
        <Services copy={copy} />
        <WhyUs copy={copy} />
        <Gallery copy={copy} />
        <Contact language={language} copy={copy} />
      </main>
      <Footer language={language} copy={copy} />
    </div>
  );
}
