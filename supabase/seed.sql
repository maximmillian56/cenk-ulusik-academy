-- ==============================================================================
-- CENK ULUŞIK ENGLISH ACADEMY - SEED DATA (Idempotent)
-- ==============================================================================

-- Site settings
INSERT INTO public.site_settings (key, value)
VALUES
  ('contact', '{"email": "info@cenkenglish.com", "phone": "+905551234567", "whatsapp": "+905551234567", "location": "İstanbul, Türkiye (Online Eğitim)"}'::jsonb),
  ('features', '{"certificates_enabled": true, "placement_test_enabled": true, "registrations_open": true}'::jsonb),
  ('teacher', '{"name": "Cenk Uluşık", "title": "İngilizce Öğretmeni & Akademi Kurucusu", "bio": "10+ yıllık tecrübesiyle binlerce öğrencinin İngilizce konuşma bariyerini aşmasına rehberlik eden Cenk Uluşık, öğrencilerin ezber yapmadan dili doğal reflekslerle konuşmasına odaklanır."}'::jsonb),
  ('video', '{"provider": "demo"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Seed courses
INSERT INTO public.courses (
  id, title, slug, short_description, description, cover_image_url, cefr_level, category, duration_hours, status, visibility, enrollment_open, certificate_enabled, is_featured, is_free, prerequisites
) VALUES
(
  'c1111111-1111-1111-1111-111111111111',
  'Sıfırdan Zirveye: A1 Başlangıç İngilizcesi',
  'sifirdan-zirveye-a1-baslangic-ingilizcesi',
  'İngilizceye sıfırdan başlayanlar için temel gramer, günlük konuşma kalıpları ve telaffuz rehberi.',
  'Bu kurs ile İngilizceye sağlam bir temel atacaksınız. Günlük hayatta kendinizi tanıtma, sipariş verme, yol tarifi isteme gibi temel iletişim becerilerini kazanacaksınız.',
  'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80',
  'A1',
  'beginner',
  12.0,
  'published',
  'public',
  TRUE,
  TRUE,
  TRUE,
  TRUE,
  ARRAY['Temel okuma yazma']
),
(
  'c2222222-2222-2222-2222-222222222222',
  'Akıcı Konuşma ve Düşünme: B1 Speaking Masterclass',
  'akici-konusma-ve-dusunme-b1-speaking-masterclass',
  'Kelimeleri kafanızda Türkçeden çevirmeden doğrudan İngilizce konuşma ve düşünme teknikleri.',
  'Bildiğinizi hissediyor ama konuşurken tıkanıyor musunuz? Bu masterclass, beyninizin İngilizce konuşma reflekslerini harekete geçirmek için özel teknikler sunar.',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
  'B1',
  'speaking',
  18.0,
  'published',
  'public',
  TRUE,
  TRUE,
  TRUE,
  FALSE,
  ARRAY['A2 seviyesi gramer ve kelime']
),
(
  'c3333333-3333-3333-3333-333333333333',
  'İleri Seviye Gramer ve Kusursuz Cümle Yapıları (B2-C1)',
  'ileri-seviye-gramer-ve-kusursuz-cumle-yapilari',
  'Inversion, Conditionals, Cleft Sentences ve akademik İngilizce cümle mimarisi.',
  'IELTS, TOEFL veya profesyonel iş hayatı için gerekli sofistike İngilizce dil yapıları.',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80',
  'B2',
  'grammar',
  24.0,
  'published',
  'public',
  TRUE,
  TRUE,
  TRUE,
  FALSE,
  ARRAY['B1 seviye yeterliliği']
)
ON CONFLICT (id) DO NOTHING;

-- Seed modules for all 3 courses
INSERT INTO public.course_modules (id, course_id, title, description, order_index)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'Modül 1: Tanışma ve Temel İletişim', 'Selamlaşma, kendini tanıtma ve to be fiili.', 1),
  ('22222222-2222-2222-2222-222222222222', 'c1111111-1111-1111-1111-111111111111', 'Modül 2: Günlük Rutinler ve Simple Present', 'Günlük hayatı ve alışkanlıkları ifade etme.', 2),
  ('11111111-2222-1111-1111-111111111111', 'c2222222-2222-2222-2222-222222222222', 'Modül 1: Zihinsel Engelleri Aşmak', 'Chunking ve gölgeleme teknikleri ile akıcı düşünme.', 1),
  ('11111111-3333-1111-1111-111111111111', 'c3333333-3333-3333-3333-333333333333', 'Modül 1: Vurgulu Cümleler (Inversion & Cleft)', 'Akademik ve profesyonel yazıda ileri cümle mimarisi.', 1)
ON CONFLICT (id) DO NOTHING;

-- Seed lessons
INSERT INTO public.lessons (
  id, module_id, course_id, title, description, lesson_type, video_url, video_provider, video_duration_seconds, content, order_index, is_preview, is_published
) VALUES
(
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'c1111111-1111-1111-1111-111111111111',
  '1. Tanışma ve Selamlaşma İfadeleri',
  'Hello, Hi, Good morning ve kendinizi tanıtmanın en doğal yolları.',
  'video',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'demo',
  480,
  E'### Tanışma ve Selamlaşma\nİngilizcede selamlaşma durumun resmiyetine göre değişiklik gösterir.\n- **Resmi:** Good morning, Good afternoon, Good evening\n- **Samimi:** Hi, Hello, Hey',
  1,
  TRUE,
  TRUE
),
(
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'c1111111-1111-1111-1111-111111111111',
  '2. To Be Fiili (Am / Is / Are) Mantığı',
  'İngilizcenin omurgası olan to be fiilinin gerçek hayatta kullanımı.',
  'video',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'demo',
  620,
  E'### To Be Fiili\nI **am**, You **are**, He/She/It **is** mantığı ve pratik alıştırmalar.',
  2,
  TRUE,
  TRUE
),
(
  '55555555-5555-5555-5555-555555555555',
  '22222222-2222-2222-2222-222222222222',
  'c1111111-1111-1111-1111-111111111111',
  '3. Günlük Rutinleri Anlatma',
  'Sabah uyanmaktan akşam uyumaya kadar bir günü İngilizce ifade etme.',
  'video',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'demo',
  540,
  E'### Günlük Rutinler\n- I wake up at 7 AM.\n- I have breakfast with my family.\n- I study English in the evening.',
  1,
  FALSE,
  TRUE
),
(
  '66666666-6666-6666-6666-666666666666',
  '11111111-2222-1111-1111-111111111111',
  'c2222222-2222-2222-2222-222222222222',
  '1. Çeviri Tuzağından Kurtulmak: Chunking Metodu',
  'Kelimeleri tek tek değil, kalıp bloklar (chunks) halinde öğrenin.',
  'video',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'demo',
  720,
  E'### Chunking Metodu\nBeynimiz dili tekil kelimeler yerine 2-4 kelimelik anlam blokları olarak işler.',
  1,
  TRUE,
  TRUE
),
(
  '77777777-7777-7777-7777-777777777777',
  '11111111-3333-1111-1111-111111111111',
  'c3333333-3333-3333-3333-333333333333',
  '1. Negative Inversion ile Güçlü Vurgu',
  'Rarely, Seldom, Not only... but also ile devrik cümle yapımı.',
  'video',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'demo',
  840,
  E'### Negative Inversion\n- Normal: *I have rarely seen such dedication.*\n- Inverted: *Rarely **have I seen** such dedication.*',
  1,
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Seed quiz & questions
INSERT INTO public.quizzes (
  id, course_id, lesson_id, title, description, difficulty, time_limit_minutes, passing_percentage, max_attempts, randomize_questions, is_published, show_results_immediately
) VALUES (
  '88888888-8888-8888-8888-888888888881',
  'c1111111-1111-1111-1111-111111111111',
  '33333333-3333-3333-3333-333333333333',
  'A1 Modül 1 Değerlendirme Testi',
  'Tanışma kalıpları ve to be fiili bilginizi test edin.',
  'A1',
  10,
  70,
  3,
  TRUE,
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quiz_questions (id, quiz_id, question_text, explanation, order_index)
VALUES
  ('99999999-9999-9999-9999-999999999901', '88888888-8888-8888-8888-888888888881', 'Which sentence is grammatically correct?', '''She'' öznesi tekil 3. şahıs olduğu için ''is'' yardımcı fiilini alır.', 1),
  ('99999999-9999-9999-9999-999999999902', '88888888-8888-8888-8888-888888888881', 'How do you respond politely to ''Nice to meet you''?', '''Nice to meet you'' ifadesine en doğal karşılık ''Nice to meet you too''dur.', 2),
  ('99999999-9999-9999-9999-999999999903', '88888888-8888-8888-8888-888888888881', 'Complete: ''Where _____ you from?''', '''You'' zamiri ile soru sorarken ''are'' kullanılır.', 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quiz_options (id, question_id, option_text, is_correct, order_index)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa101', '99999999-9999-9999-9999-999999999901', 'She are my teacher.', FALSE, 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa102', '99999999-9999-9999-9999-999999999901', 'She is my teacher.', TRUE, 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa103', '99999999-9999-9999-9999-999999999901', 'She am my teacher.', FALSE, 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa104', '99999999-9999-9999-9999-999999999901', 'She be my teacher.', FALSE, 4),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa201', '99999999-9999-9999-9999-999999999902', 'Nice to meet you too.', TRUE, 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa202', '99999999-9999-9999-9999-999999999902', 'Yes, I am.', FALSE, 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa203', '99999999-9999-9999-9999-999999999902', 'Good bye.', FALSE, 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa204', '99999999-9999-9999-9999-999999999902', 'I have 25 years old.', FALSE, 4),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa301', '99999999-9999-9999-9999-999999999903', 'is', FALSE, 1),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa302', '99999999-9999-9999-9999-999999999903', 'am', FALSE, 2),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa303', '99999999-9999-9999-9999-999999999903', 'are', TRUE, 3),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaa304', '99999999-9999-9999-9999-999999999903', 'be', FALSE, 4)
ON CONFLICT (id) DO NOTHING;

-- Seed announcements (deterministic UUIDs so ON CONFLICT works)
INSERT INTO public.announcements (id, title, content, target_audience, is_published)
VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb01', 'Yeni Kurs Yayında: B1 Speaking Masterclass!', 'Konuşma odaklı yeni kursumuz kayıtlarınıza açıldı. Hemen inceleyin!', 'all', TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbb02', 'Seviye Tespit Sınavı Güncellendi', 'A1-B2 arası yeni sorularla seviyenizi daha isabetli ölçebilirsiniz.', 'all', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Seed blog posts
INSERT INTO public.blog_posts (id, title, slug, excerpt, content, cover_image_url, category, tags, is_published, published_at)
VALUES
(
  'cccccccc-cccc-cccc-cccc-cccccccccc01',
  'İngilizce Konuşurken Neden Tıkanıyoruz? İşte Çözümü',
  'ingilizce-konusurken-neden-tikaniriz-cozumu',
  'Gramer biliyor ama konuşurken duraksıyor musunuz? Türkçeden çeviri yapma alışkanlığını kırmak için kanıtlanmış 4 egzersiz.',
  E'### İngilizce Konuşma Korkusunu Yenmek\n\nBirçok İngilizce öğrencisinin ortak sorunu şudur: *"Anlıyorum ama konuşamıyorum."*\n\n#### Ne Yapmalısınız?\n- **Gölgeleme (Shadowing):** Anadili İngilizce olan bir konuşmacıyı dinlerken aynı anda onunla birlikte konuşun.\n- **Kalıplarla Öğrenme:** Kelimeleri tekil değil, bağlam içinde cümle blokları olarak ezberleyin.\n- **Kendi Kendine Konuşma:** Günlük düşüncelerinizi sesli olarak basit İngilizce cümlelerle dile getirin.',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
  'Konuşma Teknikleri',
  ARRAY['speaking', 'akıcılık', 'öğrenme metodu'],
  TRUE,
  '2026-03-15T10:00:00Z'
),
(
  'cccccccc-cccc-cccc-cccc-cccccccccc02',
  'Günde 15 Dakika ile 1000 Yeni Kelime Nasıl Öğrenilir?',
  'gunde-15-dakika-ile-1000-yeni-kelime',
  'Aralıklı Tekrar (Spaced Repetition) sistemiyle unutma eğrisini alt edin ve kelimeleri kalıcı hafızanıza kazıyın.',
  E'### Kelimeleri Unutmamak İçin Bilimsel Yöntem\n\nHermann Ebbinghaus''un Unutma Eğrisi''ne göre, yeni öğrendiğimiz bir bilginin %70''ini 24 saat içinde unuturuz.\n\nBu döngüyü kırmanın yolu **Aralıklı Tekrar (Spaced Repetition)** yöntemidir.',
  'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80',
  'Kelime Bilgisi',
  ARRAY['vocabulary', 'spaced-repetition', 'hafıza'],
  TRUE,
  '2026-03-22T10:00:00Z'
)
ON CONFLICT (id) DO NOTHING;

-- Seed approved testimonials
INSERT INTO public.testimonials (id, student_name, student_title, content, rating, course_id, is_approved)
VALUES
  ('dddddddd-dddd-dddd-dddd-dddddddddd01', 'Ahmet Yılmaz', 'Yazılım Mühendisi', 'Cenk Hoca ile çalışmaya başlamadan önce teknik mülakatlarda çok çekiniyordum. B1 Speaking Masterclass sayesinde yurt dışındaki şirketlerle rahatça İngilizce mülakat yapabildim.', 5, 'c2222222-2222-2222-2222-222222222222', TRUE),
  ('dddddddd-dddd-dddd-dddd-dddddddddd02', 'Elif Demir', 'Mimarlık Öğrencisi', 'Ders anlatımı son derece akıcı ve mantığa oturtarak öğretiyor. Ezbere dayalı değil, dili hissederek öğreniyorsunuz. Herkese tavsiye ederim!', 5, 'c1111111-1111-1111-1111-111111111111', TRUE)
ON CONFLICT (id) DO NOTHING;
