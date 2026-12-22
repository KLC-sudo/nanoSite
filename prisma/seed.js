const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Admin User
  const adminEmail = process.env.ADMIN_EMAIL || "admin@nanoshield.ae";
  const adminPass = process.env.ADMIN_PASSWORD || "nanoshield-admin-2024";
  const passwordHash = await bcrypt.hash(adminPass, 12);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash, name: "Admin" },
    create: { email: adminEmail, passwordHash, name: "Admin", role: "admin" },
  });
  console.log(`Admin user: ${adminEmail} / ${adminPass}`);

  // Site Settings — only create if not exists (never overwrite admin changes)
  const existingSettings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  if (!existingSettings) {
    await prisma.siteSettings.create({
      data: {
        id: "default",
        logo: null,
        whatsappNumber: "+971501234567",
        phone: "+971501234567",
        email: "hello@nanoshield.ae",
        facebook: "https://facebook.com/nanoshield",
        instagram: "https://instagram.com/nanoshield",
        twitter: "https://twitter.com/nanoshield",
        serviceAreas: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"],
      },
    });
    console.log("SiteSettings created.");
  } else {
    console.log("SiteSettings already exists, skipping.");
  }

  // Hero — only create if not exists (never overwrite admin changes)
  const existingHero = await prisma.hero.findUnique({ where: { id: "default" } });
  if (!existingHero) {
    await prisma.hero.create({
      data: {
        id: "default",
        badgeEn: "German Nano Technology",
        badgeAr: "تكنولوجيا النانو الألمانية",
        headlineEn: "Invisible Shield. Absolute Fabric Protection.",
        headlineAr: "درع غير مرئي. حماية قماش مطلقة.",
        subheadlineEn:
          "UAE's premier Deep Cleaning & German-Standard Hydrophobic Nano-Coating for Sofas, Mattresses & Interiors.",
        subheadlineAr:
          "أفضل خدمة تنظيف عميق وطلاء نانو مقاوم للماء بألماني في الإمارات للأرائك والمفارش والديكور الداخلي.",
        ctaTextEn: "Calculate Instant Price",
        ctaTextAr: "احسب السعر فوراً",
      },
    });
    console.log("Hero created.");
  } else {
    console.log("Hero already exists, skipping.");
  }

  // Nano Coating — only create if not exists (never overwrite admin changes)
  const existingNano = await prisma.nanoCoating.findUnique({ where: { id: "default" } });
  if (!existingNano) {
    await prisma.nanoCoating.create({
      data: {
        id: "default",
        labelEn: "Include Hydrophobic Nano-Shield Coating",
        labelAr: "إضافة طلاء النانو المقاوم للماء",
        descriptionEn: "Adds +30% splash protection duration",
        descriptionAr: "يضيف +30٪ مدة الحماية من السكب",
        surchargePercent: 30,
        badgeTextEn: "Nano Shield Included",
        badgeTextAr: "حماية النانو مشمولة",
      },
    });
    console.log("NanoCoating created.");
  } else {
    console.log("NanoCoating already exists, skipping.");
  }

  // Service Items — only add if they don't exist (never overwrite admin changes)
  const items = [
    {
      key: "sofa", nameEn: "Sofa", nameAr: "أريكة", icon: "lucide:sofa", basePrice: 150, unitEn: "seat", unitAr: "مقعد", sortOrder: 1,
      descriptionEn: "Deep clean & nano-coating for sectional sofas, couches & loveseats. Removes dust mites, odors & stains.",
      descriptionAr: "تنظيف عميق وطلاء نانو للأرائك والمجالس. يزيل عث الغبار والروائح والبقع.",
      shortDescEn: "Premium deep clean & hydrophobic protection for sofas and couches.",
      shortDescAr: "تنظيف عميق وحماية مقاومة للماء للأرائك والمجالس.",
      imageUrl: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=600&h=400&fit=crop",
    },
    {
      key: "mattress", nameEn: "Mattress", nameAr: "مرتبة", icon: "lucide:bed", basePrice: 120, unitEn: "unit", unitAr: "وحدة", sortOrder: 2,
      descriptionEn: "Sanitization & nano-coating for mattresses. Eliminates allergens, bacteria & dust mites effectively.",
      descriptionAr: "تعقيم وطلاء نانو للمراتب. يزيل مسببات الحساسية والبكتيريا وعث الغبار بفعالية.",
      shortDescEn: "Sanitize & protect your mattress from allergens and spills.",
      shortDescAr: "عقم واحمي مرتبتك من مسببات الحساسية والسكبات.",
      imageUrl: "https://images.unsplash.com/photo-1511297487181-12c0634caeeb?w=600&h=400&fit=crop",
    },
    {
      key: "chair", nameEn: "Dining Chair", nameAr: "كرسي طعام", icon: "lucide:armchair", basePrice: 40, unitEn: "chair", unitAr: "كرسي", sortOrder: 3,
      descriptionEn: "Deep clean & nano-coat your dining chairs. Ideal for fabric upholstery & high-traffic seating.",
      descriptionAr: "تنظيف عميق وطلاء نانو لكراسي الطعام. مثالي للتنجيد القماشي عالي الاستخدام.",
      shortDescEn: "Restore and protect dining chairs from daily wear and spills.",
      shortDescAr: "جدّد واحمِ كراسي طعامك من التآكل اليومي والسكبات.",
      imageUrl: "https://images.unsplash.com/photo-1519947486511-46149fa0a254?w=600&h=400&fit=crop",
    },
    {
      key: "carpet", nameEn: "Carpet", nameAr: "سجاد", icon: "lucide:square", basePrice: 25, unitEn: "m²", unitAr: "م²", sortOrder: 4,
      descriptionEn: "Deep extract cleaning & stain protection for carpets and rugs. Restores color & freshness.",
      descriptionAr: "تنظيف عميق بالاستخراج وحماية من البقع للسجاد والموكيت. يعيد اللون والانتعاش.",
      shortDescEn: "Professional carpet cleaning with long-lasting stain protection.",
      shortDescAr: "تنظيف سجاد احترافي مع حماية طويلة الأمد من البقع.",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop",
    },
    {
      key: "curtain", nameEn: "Curtain", nameAr: "ستارة", icon: "lucide:blinds", basePrice: 35, unitEn: "m", unitAr: "م", sortOrder: 5,
      descriptionEn: "Gentle curtain cleaning & nano-coating. Removes dust, odors & allergens without shrinkage.",
      descriptionAr: "تنظيف لطيف للستائر وطلاء نانو. يزيل الغبار والروائح ومسببات الحساسية دون انكماش.",
      shortDescEn: "Refresh curtains with gentle cleaning and fabric protection.",
      shortDescAr: "انعش ستائرك بتنظيف لطيف وحماية للقماش.",
      imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&h=400&fit=crop",
    },
  ];

  for (const item of items) {
    const existing = await prisma.serviceItem.findUnique({ where: { key: item.key } });
    if (!existing) {
      await prisma.serviceItem.create({ data: item });
      console.log(`ServiceItem "${item.key}" created.`);
    } else {
      console.log(`ServiceItem "${item.key}" already exists, skipping.`);
    }
  }

  // Trust Badges — only create if not exist
  const badges = [
    {
      titleEn: "Non-Chemical",
      titleAr: "غير كيميائي",
      descriptionEn: "Zero harsh solvents or VOCs. Water-based nano-silica formula safe for enclosed spaces.",
      descriptionAr: "صفر مواد كاشطة. تركيبة نانو سيليكا قائمة على الماء آمنة للأماكن المغلقة.",
      icon: "lucide:flask-conical-off",
      color: "emerald",
      sortOrder: 1,
    },
    {
      titleEn: "Hypoallergenic",
      titleAr: "مضاد للحساسية",
      descriptionEn: "Dermatologist tested. No skin irritation, no respiratory triggers — safe for nurseries.",
      descriptionAr: "اختبار من طبيب جلدية. لا تهيج للجلد — آمن لغرف الأطفال.",
      icon: "lucide:heart-pulse",
      color: "pink",
      sortOrder: 2,
    },
    {
      titleEn: "100% Eco-Friendly",
      titleAr: "صديق للبيئة 100%",
      descriptionEn: "Biodegradable coating. UAE Municipality certified. No environmental runoff.",
      descriptionAr: "طلاء قابل للتحلل. معتمد من بلدية الإمارات.",
      icon: "lucide:leaf",
      color: "sky",
      sortOrder: 3,
    },
  ];

  for (const badge of badges) {
    const existing = await prisma.trustBadge.findFirst({ where: { titleEn: badge.titleEn } });
    if (!existing) {
      await prisma.trustBadge.create({ data: badge });
    }
  }

  // FAQs — only create if not exist
  const faqs = [
    {
      questionEn: "How long does the nano-coating last?",
      questionAr: "كم تدوم طلاء النانو؟",
      answerEn: "Our German-standard nano-coating lasts 12-18 months with normal use. We recommend annual reapplication for maximum protection.",
      answerAr: "طلاء النانو الألماني يدوم 12-18 شهراً مع الاستخدام العادي. نوصي بإعادة التطبيق سنوياً لأقصى حماية.",
      category: "general",
      sortOrder: 1,
    },
    {
      questionEn: "Is the coating safe for children and pets?",
      questionAr: "هل الطلاء آمن للأطفال والحيوانات؟",
      answerEn: "Absolutely. Our coating is 100% non-toxic, hypoallergenic, and dermatologist tested. It's safe for nurseries and pet areas.",
      answerAr: "بالتأكيد. طلاؤنا غير سام 100%، مضاد للحساسية، واختبار من طبيب جلدية. آمن لغرف الأطفال ومناطق الحيوانات.",
      category: "safety",
      sortOrder: 2,
    },
    {
      questionEn: "How long does the cleaning process take?",
      questionAr: "كم يستغرق عملية التنظيف؟",
      answerEn: "Deep cleaning takes 1-2 hours per room. The nano-coating application takes an additional 30-45 minutes and requires 2 hours drying time.",
      answerAr: "التنظيف العميق يستغرق 1-2 ساعات لكل غرفة. تطبيق طلاء النانو يستغرق 30-45 دقيقة إضافية ويتطلب ساعتين للتجفيف.",
      category: "general",
      sortOrder: 3,
    },
    {
      questionEn: "Do you offer same-day service?",
      questionAr: "هل تقدمون خدمة في نفس اليوم؟",
      answerEn: "Yes, we offer same-day service for bookings made before 10 AM, subject to availability. Contact us on WhatsApp for instant booking.",
      answerAr: "نعم، نقدم خدمة في نفس اليوم للحجوزات قبل الساعة 10 صباحاً، حسب التوفر. تواصلوا معنا على واتساب للحجز الفوري.",
      category: "booking",
      sortOrder: 4,
    },
    {
      questionEn: "What payment methods do you accept?",
      questionAr: "ما هي طرق الدفع المقبولة؟",
      answerEn: "We accept Tabby (4 installments, 0% interest), Tamara (pay in 30 days), cash, and card payments on-site after service completion.",
      answerAr: "نقبل تابي (4 دفعات، فائدة 0%)، تمارا (ادفع بعد 30 يوماً)، النقدي، والدفع بالبطاقة في الموقع.",
      category: "payment",
      sortOrder: 5,
    },
  ];

  for (const faq of faqs) {
    const existing = await prisma.faq.findFirst({ where: { questionEn: faq.questionEn } });
    if (!existing) {
      await prisma.faq.create({ data: faq });
    }
  }

  // Testimonials — only create if not exist
  const testimonials = [
    {
      customerName: "Fatima A.",
      location: "Dubai Marina",
      rating: 5,
      textEn: "Incredible service! They cleaned our sectional sofa and applied the nano-shield. Two months later, my toddler spilled juice and it beaded right off. Worth every dirham.",
      textAr: "خدمة رائعة! نظفوا أريكتنا وطبّقوا طلاء النانو. بعد شهرين، سكب ابني العصيرا وانحدر مباشرة. تستحق كل درهم.",
      verified: true,
      featured: true,
      sortOrder: 1,
    },
    {
      customerName: "Ahmed R.",
      location: "Abu Dhabi",
      rating: 5,
      textEn: "Professional from start to finish. The team arrived on time, explained the process, and the results were outstanding. My mattress feels brand new.",
      textAr: "محترفون من البداية للنهاية. وصل الفريق في الوقت المحدد، شرحوا العملية، والنتائج كانت ممتازة. مرتبتي تبدو جديدة.",
      verified: true,
      featured: true,
      sortOrder: 2,
    },
    {
      customerName: "Sarah K.",
      location: "Sharjah",
      rating: 5,
      textEn: "Finally a service that delivers on its promises. The hydrophobic coating really works — coffee just rolls off! Will definitely book again.",
      textAr: "أخيراً خدمة تفي بوعودها. طلاء مقاومة الماء يعمل حقاً — القهوة تنزلق مباشرة! سأحجز بالتأكيد مرة أخرى.",
      verified: true,
      featured: true,
      sortOrder: 3,
    },
  ];

  for (const testimonial of testimonials) {
    const existing = await prisma.testimonial.findFirst({
      where: { customerName: testimonial.customerName },
    });
    if (!existing) {
      await prisma.testimonial.create({ data: testimonial });
    }
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });