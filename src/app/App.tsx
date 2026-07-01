import { Phone, Mail, Shield, Award, Clock, CheckCircle, ArrowRight, Home, Layers, Warehouse, Settings, Droplets, SquareDashedBottom, Grid3x3, Thermometer, Snowflake } from 'lucide-react';
import { useState } from 'react';
import logo from '../imports/image-1.png';
import roofBg from '../imports/image-5.png';
import gallery1 from '../imports/0.jpg';
import gallery2 from '../imports/1.jpg';
import gallery3 from '../imports/2.jpg';
import wechatQR from '../../qr_code/wechat.png';
import whatsappQR from '../../qr_code/whatsapp.png';

type Language = 'zh' | 'en';

const MAX_IMAGE_COUNT = 5;
const MAX_TOTAL_IMAGE_BYTES = 3 * 1024 * 1024;

type EmailAttachment = {
  filename: string;
  content: string;
  contentType: string;
};

function readFileAsAttachment(file: File): Promise<EmailAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result || '');
      const content = result.includes(',') ? result.split(',')[1] : result;

      resolve({
        filename: file.name,
        content,
        contentType: file.type || 'application/octet-stream',
      });
    };

    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [language, setLanguage] = useState<Language>('zh');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: ''
  });
  const [images, setImages] = useState<File[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const toggleLanguage = () => {
    setLanguage(language === 'zh' ? 'en' : 'zh');
  };

  const t = {
    zh: {
      nav: {
        services: '服务项目',
        whyUs: '选择我们',
        gallery: '工程案例',
        contact: '联系我们'
      },
      hero: {
        title: '专业屋顶维护服务',
        slogan: 'TRUE QUALITY. TOP PROTECTION.',
        subtitle: '多伦多地区专业屋顶维护团队，提供维修、翻新、防水等全方位服务',
        description: '真品质 · 顶级保护 · 值得信赖',
        cta: '免费咨询',
        phone: '立即致电'
      },
      services: {
        title: '我们的服务',
        subtitle: '全方位专业屋顶解决方案',
        items: [
          { title: '屋顶沥青瓦' },
          { title: '金属屋顶' },
          { title: '平顶屋顶' },
          { title: '檐底板与排水槽' },
          { title: '外墙壁板' },
          { title: '天窗安装' },
          { title: '阁楼保温' },
          { title: '屋顶积雪清理' }
        ]
      },
      whyUs: {
        title: '为什么选择我们',
        subtitle: '专业 · 可靠 · 值得信赖',
        items: [
          { title: '质量保证', description: '严格选材用料扎实，保证质量' },
          { title: '专业团队', description: '10年以上行业经验，持证上岗' },
          { title: '快速响应', description: '24小时紧急服务，及时解决问题' },
          { title: '价格透明', description: '免费上门报价，无隐藏费用' }
        ]
      },
      gallery: {
        title: '工程案例',
        subtitle: '真实案例 · 专业施工 · 品质保证',
        captions: ['屋顶基层施工', '瓦片屋顶安装', '屋顶通风系统']
      },
      contact: {
        title: '联系我们',
        subtitle: '免费上门评估 · 透明报价 · 专业建议',
        info: '联系方式',
        phone: '电话',
        email: '邮箱',
        serviceArea: '服务区域：加拿大多伦多地区 200公里范围内',
        qrCode: '扫码联系我们',
        wechat: '微信',
        whatsapp: 'WhatsApp',
        form: {
          title: '在线咨询',
          name: '姓名',
          namePlaceholder: '您的姓名',
          phone: '电话',
          phonePlaceholder: '您的联系电话',
          email: '邮箱',
          emailPlaceholder: '您的邮箱（可选）',
          message: '留言',
          messagePlaceholder: '请描述您的需求...',
          images: '上传图片',
          imagesHelper: '最多上传5张图片，总大小不超过3MB（可选）',
          chooseFiles: '选择文件',
          noFileChosen: '未选择文件',
          submit: '发送消息',
          success: '感谢您的咨询！我们会尽快与您联系。'
        }
      },
      footer: {
        slogan: 'TRUE QUALITY. TOP PROTECTION.',
        rights: '© 2026 TrueTop Roofing. All rights reserved.',
        service: '专业屋顶维护服务 · 加拿大多伦多地区'
      }
    },
    en: {
      nav: {
        services: 'Services',
        whyUs: 'Why Us',
        gallery: 'Our Work',
        contact: 'Contact Us'
      },
      hero: {
        title: 'Professional Roofing Services',
        slogan: 'TRUE QUALITY. TOP PROTECTION.',
        subtitle: 'Professional roofing team in Toronto area, providing repair, replacement, waterproofing and comprehensive services',
        description: 'Quality · Protection · Trust',
        cta: 'Free Consultation',
        phone: 'Call Now'
      },
      services: {
        title: 'Our Services',
        subtitle: 'Comprehensive roofing solutions',
        items: [
          { title: 'Roof Shingles' },
          { title: 'Metal Roofing' },
          { title: 'Flat Roofing' },
          { title: 'Soffits & Eavestroughs' },
          { title: 'Siding' },
          { title: 'Skylight Installation' },
          { title: 'Attic Insulation' },
          { title: 'Snow Removal' }
        ]
      },
      whyUs: {
        title: 'Why Choose Us',
        subtitle: 'Professional · Reliable · Trustworthy',
        items: [
          { title: 'Quality Guarantee', description: 'Carefully selected materials, solid workmanship, quality guaranteed' },
          { title: 'Expert Team', description: '10+ years experience, licensed professionals' },
          { title: 'Fast Response', description: '24/7 emergency service available' },
          { title: 'Transparent Pricing', description: 'Free estimates, no hidden fees' }
        ]
      },
      gallery: {
        title: 'Our Work',
        subtitle: 'Real Projects · Professional Work · Quality Assured',
        captions: ['Roof Decking Installation', 'Shingle Roofing', 'Roof Ventilation System']
      },
      contact: {
        title: 'Get In Touch',
        subtitle: 'Free Assessment · Transparent Pricing · Expert Advice',
        info: 'Contact',
        phone: 'Phone',
        email: 'Email',
        serviceArea: 'Service Area: Within 200km of Toronto, Canada',
        qrCode: 'Scan to Contact',
        wechat: 'WeChat',
        whatsapp: 'WhatsApp',
        form: {
          title: 'Send Message',
          name: 'Name',
          namePlaceholder: 'Your name',
          phone: 'Phone',
          phonePlaceholder: 'Your phone number',
          email: 'Email',
          emailPlaceholder: 'Your email (optional)',
          message: 'Message',
          messagePlaceholder: 'Tell us about your project...',
          images: 'Upload Images',
          imagesHelper: 'Upload up to 5 images, 3MB total (optional)',
          chooseFiles: 'Choose Files',
          noFileChosen: 'No file chosen',
          submit: 'Send Message',
          success: 'Thank you! We will contact you soon.'
        }
      },
      footer: {
        slogan: 'TRUE QUALITY. TOP PROTECTION.',
        rights: '© 2026 TrueTop Roofing. All rights reserved.',
        service: 'Professional Roofing Services · Toronto, Canada'
      }
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const attachments = await Promise.all(images.map(readFileAsAttachment));

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          attachments,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setShowSuccess(true);
        setFormData({ name: '', phone: '', email: '', message: '' });
        setImages([]);
        setTimeout(() => setShowSuccess(false), 5000);
      } else {
        console.error('Form submission error:', data);
        alert(language === 'zh' ? '提交失败，请稍后重试或直接致电我们。' : 'Submission failed. Please try again or call us directly.');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      alert(language === 'zh' ? '提交失败，请稍后重试或直接致电我们。' : 'Submission failed. Please try again or call us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const serviceIcons = [Home, Layers, Warehouse, Droplets, Grid3x3, SquareDashedBottom, Thermometer, Snowflake];
  const advantageIcons = [Shield, Award, Clock, CheckCircle];

  return (
    <div className="min-h-screen">
      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
          <div className="bg-white rounded-lg shadow-2xl border border-sky-200 px-8 py-6 flex items-center gap-4 max-w-md">
            <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-1">
                {language === 'zh' ? '提交成功！' : 'Success!'}
              </h3>
              <p className="text-sm text-gray-600">
                {t[language].contact.form.success}
              </p>
            </div>
            <button
              onClick={() => setShowSuccess(false)}
              className="ml-4 text-gray-400 hover:text-gray-600 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Logo" className="h-10 md:h-12" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
              <div>
                <p className="font-bold text-white text-base md:text-lg tracking-tight drop-shadow-lg">TRUETOP ROOFING</p>
                <p className="text-xs text-white/90 drop-shadow hidden sm:block">TRUE QUALITY, TOP PROTECTION</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <button onClick={toggleLanguage} className="text-sm text-white hover:text-sky-200 transition font-semibold drop-shadow">
                {language === 'zh' ? 'EN' : '中文'}
              </button>
              <a href="#services" className="text-sm text-white hover:text-sky-200 transition drop-shadow font-semibold">{t[language].nav.services}</a>
              <a href="#why-us" className="text-sm text-white hover:text-sky-200 transition drop-shadow font-semibold">{t[language].nav.whyUs}</a>
              <a href="#gallery" className="text-sm text-white hover:text-sky-200 transition drop-shadow font-semibold">{t[language].nav.gallery}</a>
              <a href="#contact" className="text-sm text-white hover:text-sky-200 transition drop-shadow font-semibold">
                {t[language].nav.contact}
              </a>
            </nav>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden items-center gap-3">
              <button onClick={toggleLanguage} className="text-sm text-white hover:text-sky-200 transition font-semibold drop-shadow px-3 py-2 whitespace-nowrap min-w-[2.5rem]">
                {language === 'zh' ? 'EN' : '中文'}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white p-2"
                aria-label="Toggle menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-sky-900/95 backdrop-blur-lg">
            <nav className="flex flex-col px-6 py-4 space-y-4">
              <a
                href="#services"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white hover:text-sky-200 transition font-semibold py-2"
              >
                {t[language].nav.services}
              </a>
              <a
                href="#why-us"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white hover:text-sky-200 transition font-semibold py-2"
              >
                {t[language].nav.whyUs}
              </a>
              <a
                href="#gallery"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white hover:text-sky-200 transition font-semibold py-2"
              >
                {t[language].nav.gallery}
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white hover:text-sky-200 transition font-semibold py-2"
              >
                {t[language].nav.contact}
              </a>
            </nav>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-900 via-sky-800/95 to-sky-900"></div>
        <img src={roofBg} alt="Roofing" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10 py-32">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6 drop-shadow-2xl">
              {language === 'zh' ? '专业屋顶维护服务' : 'Professional Roofing Services'}
            </h1>
            <p className="text-xl md:text-2xl text-white/95 leading-relaxed mb-8 drop-shadow-lg">
              {t[language].hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <a href="#contact" className="inline-flex items-center justify-center gap-3 bg-sky-500 text-white px-10 py-5 rounded-md hover:bg-sky-600 transition font-semibold text-lg shadow-2xl">
                <Phone className="w-5 h-5" />
                {t[language].hero.cta}
              </a>
              <a href="tel:647-868-5188" className="inline-flex items-center justify-center gap-3 bg-white/95 backdrop-blur-sm text-gray-900 px-10 py-5 rounded-md hover:bg-white transition font-semibold text-lg shadow-2xl">
                647-868-5188
              </a>
            </div>
            <div className="flex gap-12">
              <div>
                <p className="text-4xl font-bold text-white mb-1">10+</p>
                <p className="text-white/90">{language === 'zh' ? '年经验' : 'Years Experience'}</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-white mb-1">500+</p>
                <p className="text-white/90">{language === 'zh' ? '完成项目' : 'Projects Completed'}</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-white mb-1">100%</p>
                <p className="text-white/90">{language === 'zh' ? '客户满意' : 'Satisfaction'}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ArrowRight className="w-6 h-6 text-white rotate-90" />
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t[language].services.title}</h2>
            <p className="text-lg text-gray-600">{t[language].services.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {t[language].services.items.map((service, index) => {
              const Icon = serviceIcons[index];
              return (
                <div key={index} className="group text-center">
                  <div className="w-16 h-16 lg:w-20 lg:h-20 bg-sky-500 rounded-full flex items-center justify-center mb-4 lg:mb-6 mx-auto group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-sky-500/30 transition-all duration-300">
                    <Icon className="w-8 h-8 lg:w-10 lg:h-10 text-white" />
                  </div>
                  <h3 className="text-base lg:text-xl font-bold text-gray-900">{service.title}</h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section id="why-us" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t[language].whyUs.title}</h2>
            <p className="text-lg text-gray-600">{t[language].whyUs.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {t[language].whyUs.items.map((item, index) => {
              const Icon = advantageIcons[index];
              return (
                <div key={index} className="text-center group">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-sky-500 rounded-full flex items-center justify-center mb-4 lg:mb-6 mx-auto group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-sky-500/30 transition-all duration-300">
                    <Icon className="w-7 h-7 lg:w-8 lg:h-8 text-white" />
                  </div>
                  <h3 className="text-base lg:text-xl font-bold text-gray-900 mb-2 lg:mb-3">{item.title}</h3>
                  <p className="text-sm lg:text-base text-gray-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t[language].gallery.title}</h2>
            <p className="text-lg text-gray-600">{t[language].gallery.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8">
            {[gallery1, gallery2, gallery3].map((src, index) => (
              <div key={index} className={`group relative overflow-hidden rounded-lg aspect-[4/3] ${index === 2 ? 'col-span-2 md:col-span-1' : ''}`}>
                <img src={src} alt={t[language].gallery.captions[index]} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="absolute bottom-4 md:bottom-6 left-4 md:left-6 right-4 md:right-6">
                    <p className="text-white font-semibold text-sm md:text-lg">{t[language].gallery.captions[index]}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{t[language].contact.title}</h2>
            <p className="text-lg text-gray-600">{t[language].contact.subtitle}</p>
          </div>
          <div className="bg-white rounded-xl shadow-xl overflow-hidden">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="bg-sky-500 p-12 text-white">
                <h3 className="text-2xl font-bold mb-8">{t[language].contact.info}</h3>
                <div className="space-y-6">
                  <div className="flex gap-4 items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sky-100 text-sm mb-1">{t[language].contact.phone}</p>
                      <a href="tel:647-868-5188" className="text-xl font-bold hover:text-sky-100 transition">647-868-5188</a>
                    </div>
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sky-100 text-sm mb-1">{t[language].contact.email}</p>
                      <a href="mailto:ryanzhao.realtor@gmail.com" className="text-sm hover:text-sky-100 transition break-all">ryanzhao.realtor@gmail.com</a>
                    </div>
                  </div>
                  <div className="pt-6 border-t border-white/20">
                    <p className="text-sm text-sky-100">{t[language].contact.serviceArea}</p>
                  </div>
                  <div className="pt-6 border-t border-white/20">
                    <h4 className="font-bold mb-4">{t[language].contact.qrCode}</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="bg-white p-3 rounded-lg mb-2 inline-block">
                          <img src={wechatQR} alt="WeChat QR Code" className="w-24 h-24" />
                        </div>
                        <p className="text-sm text-sky-100">{t[language].contact.wechat}</p>
                      </div>
                      <div className="text-center">
                        <div className="bg-white p-3 rounded-lg mb-2 inline-block">
                          <img src={whatsappQR} alt="WhatsApp QR Code" className="w-24 h-24" />
                        </div>
                        <p className="text-sm text-sky-100">{t[language].contact.whatsapp}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <form onSubmit={handleSubmit} className="p-12 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    placeholder={t[language].contact.form.namePlaceholder}
                  />
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    placeholder={t[language].contact.form.phonePlaceholder}
                  />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  placeholder={t[language].contact.form.emailPlaceholder}
                />
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows={5}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none transition"
                  placeholder={t[language].contact.form.messagePlaceholder}
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t[language].contact.form.images}
                  </label>
                  <div className="relative">
                    <input
                      id="file-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length > MAX_IMAGE_COUNT) {
                          alert(language === 'zh' ? '最多只能上传5张图片' : 'Maximum 5 images allowed');
                          e.target.value = '';
                          return;
                        }
                        const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
                        if (totalBytes > MAX_TOTAL_IMAGE_BYTES) {
                          alert(language === 'zh' ? '图片总大小不能超过3MB' : 'Images must be 3MB total or less');
                          e.target.value = '';
                          return;
                        }
                        setImages(files);
                      }}
                      className="hidden"
                    />
                    <label
                      htmlFor="file-upload"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between cursor-pointer hover:bg-gray-100 transition"
                    >
                      <span className="text-sm text-gray-700">
                        {images.length > 0
                          ? `${images.length} ${language === 'zh' ? '张图片已选择' : 'image(s) selected'}`
                          : t[language].contact.form.noFileChosen
                        }
                      </span>
                      <span className="px-4 py-2 bg-sky-500 text-white text-sm font-semibold rounded-md hover:bg-sky-600 transition">
                        {t[language].contact.form.chooseFiles}
                      </span>
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{t[language].contact.form.imagesHelper}</p>
                  {images.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {images.map((img, idx) => (
                        <div key={idx} className="text-xs bg-sky-50 text-sky-700 px-2 py-1 rounded flex items-center gap-1">
                          <span>📷</span>
                          <span>{img.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-sky-500 text-white py-4 rounded-lg font-semibold hover:bg-sky-600 transition shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (language === 'zh' ? '发送中...' : 'Sending...') : t[language].contact.form.submit}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt="Logo" className="h-12" />
                <div>
                  <p className="font-bold text-lg">TRUETOP ROOFING</p>
                  <p className="text-sm text-sky-400">TRUE QUALITY,<br />TOP PROTECTION</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                {language === 'zh' ? '多伦多地区专业屋顶维护服务，值得信赖的屋顶解决方案专家。' : 'Professional roofing services in Toronto area. Your trusted roofing solution expert.'}
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">{language === 'zh' ? '快速链接' : 'Quick Links'}</h4>
              <nav className="flex flex-col gap-3">
                <a href="#services" className="text-gray-400 hover:text-sky-400 transition text-sm">{t[language].nav.services}</a>
                <a href="#why-us" className="text-gray-400 hover:text-sky-400 transition text-sm">{t[language].nav.whyUs}</a>
                <a href="#gallery" className="text-gray-400 hover:text-sky-400 transition text-sm">{t[language].nav.gallery}</a>
                <a href="#contact" className="text-gray-400 hover:text-sky-400 transition text-sm">{t[language].nav.contact}</a>
              </nav>
            </div>
            <div>
              <h4 className="font-bold mb-4">{t[language].contact.info}</h4>
              <div className="space-y-3 text-sm">
                <a href="tel:647-868-5188" className="flex items-center gap-2 text-gray-400 hover:text-sky-400 transition">
                  <Phone className="w-4 h-4" />
                  647-868-5188
                </a>
                <a href="mailto:ryanzhao.realtor@gmail.com" className="flex items-center gap-2 text-gray-400 hover:text-sky-400 transition break-all">
                  <Mail className="w-4 h-4" />
                  ryanzhao.realtor@gmail.com
                </a>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-center">
            <p className="text-sm text-gray-500">{t[language].footer.rights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
