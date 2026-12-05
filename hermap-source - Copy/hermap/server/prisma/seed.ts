import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/db.js';

async function main() {
  console.log('[Seed] Seeding የእሷMAP (HERMAP) synthetic demonstration database...');

  const passwordRounds = 10;
  const adminHash = await bcrypt.hash('DemoAdmin!2026', passwordRounds);
  const orgHash = await bcrypt.hash('DemoOrg!2026', passwordRounds);
  const staffHash = await bcrypt.hash('DemoStaff!2026', passwordRounds);
  const userHash = await bcrypt.hash('DemoUser!2026', passwordRounds);

  // 1. Users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@hermap.demo' },
    update: {},
    create: {
      email: 'admin@hermap.demo',
      passwordHash: adminHash,
      role: 'ADMIN',
      preferredLanguage: 'en',
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: 'Abeba Tadesse (Demo Admin)',
          phone: '+251-911-000101',
          city: 'Addis Ababa',
          subCity: 'Bole',
        },
      },
      verification: {
        create: {
          provider: 'FAYDA_DEMO',
          demoReferenceCode: 'FAYDA-DEMO-ADMIN-01',
          status: 'VERIFIED_DEMO',
          verifiedAt: new Date(),
          notes: 'Synthetic demo verification record',
        },
      },
    },
  });

  const orgLeadUser = await prisma.user.upsert({
    where: { email: 'org@hermap.demo' },
    update: {},
    create: {
      email: 'org@hermap.demo',
      passwordHash: orgHash,
      role: 'SUPPORT_ORG',
      preferredLanguage: 'en',
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: 'Tigist Alemu (Demo Org Lead)',
          phone: '+251-911-000202',
          city: 'Addis Ababa',
          subCity: 'Yeka',
        },
      },
      verification: {
        create: {
          provider: 'FAYDA_DEMO',
          demoReferenceCode: 'FAYDA-DEMO-ORG-01',
          status: 'VERIFIED_DEMO',
          verifiedAt: new Date(),
        },
      },
    },
  });

  const staffUser = await prisma.user.upsert({
    where: { email: 'staff@hermap.demo' },
    update: {},
    create: {
      email: 'staff@hermap.demo',
      passwordHash: staffHash,
      role: 'ORG_STAFF',
      preferredLanguage: 'am',
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: 'Rahel Bekele (Demo Case Worker)',
          phone: '+251-911-000203',
          city: 'Addis Ababa',
          subCity: 'Kirkos',
        },
      },
    },
  });

  const pendingOrgUser = await prisma.user.upsert({
    where: { email: 'pendingorg@hermap.demo' },
    update: {},
    create: {
      email: 'pendingorg@hermap.demo',
      passwordHash: orgHash,
      role: 'SUPPORT_ORG',
      preferredLanguage: 'en',
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: 'Mekdes Haile (Demo Pending Org)',
          phone: '+251-911-000204',
          city: 'Hawassa',
        },
      },
    },
  });

  const generalUser = await prisma.user.upsert({
    where: { email: 'user@hermap.demo' },
    update: {},
    create: {
      email: 'user@hermap.demo',
      passwordHash: userHash,
      role: 'GENERAL_USER',
      preferredLanguage: 'en',
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: 'Selamawit Kebede (Demo User)',
          phone: '+251-911-000303',
          city: 'Addis Ababa',
          subCity: 'Arada',
        },
      },
      verification: {
        create: {
          provider: 'FAYDA_DEMO',
          status: 'UNVERIFIED',
        },
      },
    },
  });

  // 2. Organizations
  const existingOrgCount = await prisma.organization.count();
  let primaryOrg;
  let legalOrg;

  if (existingOrgCount === 0) {
    primaryOrg = await prisma.organization.create({
      data: {
        name: 'Addis Women Care & Safe Support Alliance (Sample)',
        nameAm: 'አዲስ የሴቶች እንክብካቤ እና ደህንነት ድጋፍ ማህበር (ናሙና)',
        description:
          'Fictional sample organization providing trauma-informed counseling, emergency shelter coordination, and referral support in Addis Ababa.',
        descriptionAm:
          'በአዲስ አበባ የስነ-ልቦና ምክር፣ ጊዜያዊ መጠለያ እና የሪፈራል ድጋፍ የሚሰጥ የናሙና ድርጅት።',
        email: 'care-sample@hermap.demo',
        phone: '+251-11-000-1100',
        website: 'https://example.org/addis-women-care-sample',
        address: 'Bole Sub-City, Sample Road 12',
        city: 'Addis Ababa',
        region: 'Addis Ababa',
        serviceCategories: JSON.stringify(['psychological', 'womens-org', 'emergency']),
        approvalStatus: 'APPROVED',
        serviceAvailability: 'ACCEPTING',
        isSampleData: true,
      },
    });

    legalOrg = await prisma.organization.create({
      data: {
        name: 'Ethiopian Women Legal Aid Collective (Sample)',
        nameAm: 'የኢትዮጵያ የሴቶች የህግ ድጋፍ ማህበር (ናሙና)',
        description:
          'Fictional sample legal aid center supporting women with family law, workplace rights, and protective order navigation.',
        descriptionAm:
          'በቤተሰብ ህግ፣ የስራ ቦታ መብቶች እና የህግ ጥበቃ ጉዳዮች ድጋፍ የሚሰጥ የናሙና የህግ ማዕከል።',
        email: 'legal-sample@hermap.demo',
        phone: '+251-11-000-2200',
        address: 'Kirkos Sub-City, Sample Avenue 4',
        city: 'Addis Ababa',
        region: 'Addis Ababa',
        serviceCategories: JSON.stringify(['legal', 'womens-org']),
        approvalStatus: 'APPROVED',
        serviceAvailability: 'ACCEPTING',
        isSampleData: true,
      },
    });

    const pendingOrg = await prisma.organization.create({
      data: {
        name: 'Hawassa Safe Haven Network (Sample Pending)',
        nameAm: 'ሀዋሳ የደህንነት መጠለያ ኔትወርክ (በመጠባበቅ ላይ ያለ ናሙና)',
        description:
          'Fictional sample organization awaiting administrator verification before accessing assigned support cases.',
        descriptionAm: 'የአስተዳዳሪ ማረጋገጫ በመጠባበቅ ላይ ያለ የናሙና ድርጅት።',
        email: 'hawassa-sample@hermap.demo',
        phone: '+251-46-000-3300',
        address: 'Tabor Sub-City, Sample Plaza 8',
        city: 'Hawassa',
        region: 'Sidama',
        serviceCategories: JSON.stringify(['psychological', 'healthcare']),
        approvalStatus: 'PENDING',
        serviceAvailability: 'LIMITED',
        isSampleData: true,
      },
    });

    await prisma.organizationStaff.createMany({
      data: [
        { organizationId: primaryOrg.id, userId: orgLeadUser.id, title: 'Program Director', isLead: true },
        { organizationId: primaryOrg.id, userId: staffUser.id, title: 'Senior Case Worker', isLead: false },
        { organizationId: pendingOrg.id, userId: pendingOrgUser.id, title: 'Coordinator', isLead: true },
      ],
    });
  } else {
    primaryOrg = await prisma.organization.findFirst({ where: { approvalStatus: 'APPROVED' } });
    legalOrg = await prisma.organization.findFirst({ where: { approvalStatus: 'APPROVED', id: { not: primaryOrg?.id } } });
  }

  // 3. Service Categories & Verified Sample Service Locations
  const serviceCats = [
    { slug: 'hospitals', nameEn: 'Hospitals', nameAm: 'ሆስፒታሎች', descriptionEn: 'Emergency and specialized medical care hospitals', icon: 'hospital' },
    { slug: 'healthcare', nameEn: 'Healthcare Centers', nameAm: 'የጤና ማዕከላት', descriptionEn: 'Primary clinics and confidential reproductive care', icon: 'heart-pulse' },
    { slug: 'legal', nameEn: 'Legal Assistance', nameAm: 'የህግ ድጋፍ', descriptionEn: 'Pro-bono legal aid and rights advocacy', icon: 'scale' },
    { slug: 'psychological', nameEn: 'Psychological Support', nameAm: 'የስነ-ልቦና ድጋፍ', descriptionEn: 'Trauma-informed counseling and mental health care', icon: 'brain-heart' },
    { slug: 'womens-org', nameEn: "Women's Support Organizations", nameAm: 'የሴቶች ድጋፍ ድርጅቶች', descriptionEn: 'Community shelters, empowerment, and advocacy NGOs', icon: 'shield-check' },
    { slug: 'emergency', nameEn: 'Emergency Support Services', nameAm: 'የአደጋ ጊዜ ድጋፍ', descriptionEn: '24/7 crisis hotlines and rapid response desks', icon: 'phone-call' },
  ];

  const catMap: Record<string, string> = {};
  for (const c of serviceCats) {
    const upserted = await prisma.serviceCategory.upsert({
      where: { slug: c.slug },
      update: { nameEn: c.nameEn, nameAm: c.nameAm },
      create: c,
    });
    catMap[c.slug] = upserted.id;
  }

  if ((await prisma.serviceLocation.count()) === 0) {
    await prisma.serviceLocation.createMany({
      data: [
        {
          organizationId: primaryOrg?.id ?? null,
          categoryId: catMap['womens-org'],
          name: 'Addis Women Care Hub [Sample]',
          nameAm: 'አዲስ የሴቶች እንክብካቤ ማዕከል [ናሙና]',
          address: 'Bole Medhanialem Area, Sample St 12, Addis Ababa',
          city: 'Addis Ababa',
          latitude: 8.9974,
          longitude: 38.7868,
          phone: '+251-11-000-1100',
          email: 'care-sample@hermap.demo',
          operatingHours: 'Mon-Sat 08:30 - 17:30',
          isVerified: true,
          isSampleData: true,
        },
        {
          organizationId: legalOrg?.id ?? null,
          categoryId: catMap['legal'],
          name: 'Women Legal Aid Clinic [Sample]',
          nameAm: 'የሴቶች የህግ ድጋፍ ክሊኒክ [ናሙና]',
          address: 'Kirkos Kazanchis Area, Sample Bldg 4, Addis Ababa',
          city: 'Addis Ababa',
          latitude: 9.0156,
          longitude: 38.7652,
          phone: '+251-11-000-2200',
          email: 'legal-sample@hermap.demo',
          operatingHours: 'Mon-Fri 08:30 - 17:00',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['hospitals'],
          name: 'Central Women & Maternal Hospital [Sample]',
          nameAm: 'ማዕከላዊ የሴቶች እና እናቶች ሆስፒታል [ናሙና]',
          address: 'Lideta Sub-City, Sample Medical Rd, Addis Ababa',
          city: 'Addis Ababa',
          latitude: 9.0102,
          longitude: 38.7385,
          phone: '+251-11-000-4100',
          operatingHours: '24 Hours / 7 Days',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['psychological'],
          name: 'Selam Trauma & Counseling Center [Sample]',
          nameAm: 'ሰላም የስነ-ልቦና ምክር ማዕከል [ናሙና]',
          address: 'Yeka Sub-City, Signal Area, Addis Ababa',
          city: 'Addis Ababa',
          latitude: 9.0298,
          longitude: 38.7891,
          phone: '+251-11-000-5100',
          operatingHours: 'Mon-Sat 09:00 - 18:00',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['emergency'],
          name: 'Addis Rapid Crisis Response Desk [Sample]',
          nameAm: 'አዲስ ፈጣን የአደጋ ጊዜ ምላሽ ማዕከል [ናሙና]',
          address: 'Arada Piassa Area, Sample Center, Addis Ababa',
          city: 'Addis Ababa',
          latitude: 9.0352,
          longitude: 38.7525,
          phone: '+251-11-000-9911',
          operatingHours: '24/7 Emergency Hotline & Desk',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['healthcare'],
          name: 'Adama Community Women Health Clinic [Sample]',
          nameAm: 'አዳማ የሴቶች ጤና ክሊኒክ [ናሙና]',
          address: 'Kebele 04, Sample Avenue, Adama',
          city: 'Adama',
          latitude: 8.54,
          longitude: 39.27,
          phone: '+251-22-000-6200',
          operatingHours: 'Mon-Sat 08:00 - 17:00',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['womens-org'],
          name: 'Bahir Dar Women Solidarity Center [Sample]',
          nameAm: 'ባህር ዳር የሴቶች አጋርነት ማዕከል [ናሙና]',
          address: 'Tana Sub-City, Sample St, Bahir Dar',
          city: 'Bahir Dar',
          latitude: 11.5936,
          longitude: 37.3908,
          phone: '+251-58-000-7300',
          operatingHours: 'Mon-Fri 08:30 - 17:00',
          isVerified: true,
          isSampleData: true,
        },
        {
          categoryId: catMap['legal'],
          name: 'Hawassa Family & Legal Support Office [Sample]',
          nameAm: 'ሀዋሳ የቤተሰብ እና ህግ ድጋፍ ቢሮ [ናሙና]',
          address: 'Piassa Area, Sample Bldg, Hawassa',
          city: 'Hawassa',
          latitude: 7.0621,
          longitude: 38.4763,
          phone: '+251-46-000-8400',
          operatingHours: 'Mon-Fri 08:30 - 16:30',
          isVerified: true,
          isSampleData: true,
        },
      ],
    });
  }

  // 4. Business Categories & Women Empowerment Marketplace
  const bizCats = [
    { slug: 'fashion', nameEn: 'Fashion', nameAm: 'ፋሽን' },
    { slug: 'beauty', nameEn: 'Beauty', nameAm: 'ውበት' },
    { slug: 'food', nameEn: 'Food', nameAm: 'ምግብ' },
    { slug: 'technology', nameEn: 'Technology', nameAm: 'ቴክኖሎጂ' },
    { slug: 'education', nameEn: 'Education', nameAm: 'ትምህርት' },
    { slug: 'handmade', nameEn: 'Handmade products', nameAm: 'የእጅ ስራዎች' },
    { slug: 'professional', nameEn: 'Professional services', nameAm: 'ሙያዊ አገልግሎቶች' },
    { slug: 'other', nameEn: 'Other', nameAm: 'ሌሎች' },
  ];

  const bizCatMap: Record<string, string> = {};
  for (const bc of bizCats) {
    const upserted = await prisma.businessCategory.upsert({
      where: { slug: bc.slug },
      update: { nameEn: bc.nameEn, nameAm: bc.nameAm },
      create: bc,
    });
    bizCatMap[bc.slug] = upserted.id;
  }

  if ((await prisma.business.count()) === 0) {
    await prisma.business.create({
      data: {
        ownerId: generalUser.id,
        categoryId: bizCatMap['fashion'],
        name: 'Tilet Heritage Studio (Sample)',
        nameAm: 'ጥለት ቅርስ ስቱዲዮ (ናሙና)',
        description:
          'Women-owned contemporary Ethiopian handwoven cotton apparel and scarves crafted with local artisans in Addis Ababa.',
        descriptionAm: 'በአዲስ አበባ በሴቶች የሚመራ ዘመናዊ የኢትዮጵያ የሽመና አልባሳት ስቱዲዮ።',
        location: 'Bole Atlas, Sample Mall 2nd Floor',
        city: 'Addis Ababa',
        phone: '+251-911-555001',
        email: 'tilet-sample@hermap.demo',
        imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
        approvalStatus: 'APPROVED',
        promotions: {
          create: {
            title: 'Community Solidarity Discount',
            titleAm: 'የማህበረሰብ አጋርነት ቅናሽ',
            description: '15% seasonal discount on handwoven shawls and modern office wear.',
            discountText: '15% OFF',
            eligibleAudienceNote: 'Open to all eligible customers',
            isActive: true,
          },
        },
      },
    });

    await prisma.business.create({
      data: {
        ownerId: generalUser.id,
        categoryId: bizCatMap['technology'],
        name: 'EthioCode Women Tech Hub (Sample)',
        nameAm: 'ኢትዮኮድ የሴቶች ቴክ ማዕከል (ናሙና)',
        description:
          'Web development, digital literacy workshops, and IT consulting led by Ethiopian women engineers.',
        descriptionAm: 'በኢትዮጵያውያን ሴት መሐንዲሶች የሚመራ የድረ-ገጽ ልማት እና የዲጂታል ክህሎት ስልጠና።',
        location: 'Kazanchis, Sample Tech Tower',
        city: 'Addis Ababa',
        phone: '+251-911-555002',
        email: 'ethiocode-sample@hermap.demo',
        imageUrl: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=800&q=80',
        approvalStatus: 'APPROVED',
        promotions: {
          create: {
            title: 'Digital Skills Starter Bundle',
            titleAm: 'የዲጂታል ክህሎት ቅናሽ',
            description: '20% tuition support on beginner web & digital safety bootcamps.',
            discountText: '20% OFF Tuition',
            eligibleAudienceNote: 'Open to all eligible customers',
            isActive: true,
          },
        },
      },
    });

    await prisma.business.create({
      data: {
        ownerId: orgLeadUser.id,
        categoryId: bizCatMap['food'],
        name: 'Enat Specialty Coffee & Roastery (Sample)',
        nameAm: 'እናት ልዩ ቡና መቁያ (ናሙና)',
        description:
          'Single-origin Sidama and Yirgacheffe coffee roasted daily by a women-owned cooperative.',
        descriptionAm: 'በሴቶች ህብረት ስራ ማህበር የሚቀርብ ጥራት ያለው የሲዳማ እና ይርጋጨፌ ቡና።',
        location: 'Sarbet, Sample Plaza',
        city: 'Addis Ababa',
        phone: '+251-911-555003',
        imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
        approvalStatus: 'APPROVED',
        promotions: {
          create: {
            title: 'Morning Roastery Offer',
            description: '10% off 1kg whole bean bags on weekdays.',
            discountText: '10% OFF',
            eligibleAudienceNote: 'Open to all eligible customers',
            isActive: true,
          },
        },
      },
    });

    await prisma.business.create({
      data: {
        ownerId: generalUser.id,
        categoryId: bizCatMap['handmade'],
        name: 'Zema Clay & Basketry Collective (Sample)',
        nameAm: 'ዜማ የሸክላ እና ቅርጫት ስራዎች (ናሙና)',
        description:
          'Eco-friendly woven mesob baskets, ceramic homeware, and artisan gifts supporting rural women makers.',
        descriptionAm: 'የገጠር ሴት የእጅ ባለሙያዎችን የሚደግፉ የመሶብ እና የሸክላ ስራዎች።',
        location: 'Lake Side Road, Sample Craft Market',
        city: 'Bahir Dar',
        phone: '+251-911-555004',
        imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
        approvalStatus: 'APPROVED',
      },
    });

    await prisma.business.create({
      data: {
        ownerId: generalUser.id,
        categoryId: bizCatMap['beauty'],
        name: 'Moringa Pure Botanical Skincare (Sample)',
        nameAm: 'ሞሪንጋ የተፈጥሮ የቆዳ እንክብካቤ (ናሙና)',
        description:
          'Natural shea, moringa, and nigella seed skincare formulated in Ethiopia without harsh chemicals.',
        descriptionAm: 'በኢትዮጵያ ከተፈጥሮ እፅዋት የሚዘጋጅ የቆዳ እንክብካቤ ምርቶች።',
        location: 'Bole Brass, Sample Shop 9',
        city: 'Addis Ababa',
        phone: '+251-911-555005',
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
        approvalStatus: 'PENDING',
        promotions: {
          create: {
            title: 'Launch Week Community Offer',
            description: '12% off natural oil gift sets.',
            discountText: '12% OFF',
            eligibleAudienceNote: 'Open to all eligible customers',
            isActive: true,
          },
        },
      },
    });
  }

  // 5. Bilingual Awareness & Educational Resources
  if ((await prisma.educationalResource.count()) === 0) {
    await prisma.educationalResource.createMany({
      data: [
        {
          slug: 'understanding-your-rights-ethiopia',
          type: 'ARTICLE',
          category: 'WOMENS_RIGHTS',
          titleEn: 'Understanding Women’s Legal Protections and Rights',
          titleAm: 'የሴቶች የህግ ጥበቃ እና መብቶችን መረዳት',
          summaryEn:
            'An overview of legal protections, constitutional equality, and how to access pro-bono legal counsel safely.',
          summaryAm:
            'ስለ ህገ-መንግስታዊ እኩልነት፣ የህግ ጥበቃ እና ነፃ የህግ ምክር እንዴት በደህንነት ማግኘት እንደሚቻል አጠቃላይ መግለጫ።',
          contentEn:
            'Every woman has the right to live free from physical, psychological, sexual, and economic harm. In Ethiopia, legal frameworks recognize equality, protection from domestic harm, and access to justice. If you are unsure of your legal options, verified legal aid organizations can explain protective measures, documentation steps, and family law rights without pressuring you to take any immediate legal action.',
          contentAm:
            'ማንኛዋም ሴት ከአካላዊ፣ ስነ-ልቦናዊ፣ ወሲባዊ እና ኢኮኖሚያዊ ጥቃት ነፃ ሆና የመኖር መብት አላት። በኢትዮጵያ የህግ ማዕቀፎች እኩልነትን እና ከቤት ውስጥ ጥቃት ጥበቃን ያረጋግጣሉ። የተረጋገጡ የህግ ድጋፍ ድርጅቶች ያለምንም ጫና አማራጮችዎን ሊያብራሩልዎት ይችላሉ።',
          readMinutes: 5,
          isPublished: true,
          authorId: adminUser.id,
        },
        {
          slug: 'consent-and-healthy-boundaries',
          type: 'ARTICLE',
          category: 'CONSENT',
          titleEn: 'Consent, Respect, and Personal Boundaries',
          titleAm: 'ስምምነት (Consent)፣ ክብር እና የግል ድንበሮች',
          summaryEn:
            'Clear principles on enthusiastic, ongoing, and voluntary consent in relationships and everyday life.',
          summaryAm: 'በግንኙነቶች እና በዕለት ተዕለት ህይወት ውስጥ ስለ ነፃ እና ቀጣይነት ያለው ስምምነት ግልጽ መርሆዎች።',
          contentEn:
            'Consent means clear, voluntary, informed, and enthusiastic agreement. Silence, fear, pressure, or incapacity never equals consent. Everyone has the right to set boundaries and change their mind at any time. Healthy relationships are built on mutual respect, safety, and open communication.',
          contentAm:
            'ስምምነት ማለት ግልጽ፣ በነፃ ፈቃድ ላይ የተመሰረተ እና ያለጫና የሚሰጥ ፈቃድ ነው። ዝምታ፣ ፍርሃት ወይም ማስገደድ ስምምነት አይደለም። ማንኛውም ሰው በማንኛውም ጊዜ ድንበር የማበጀት እና ሀሳቡን የመቀየር መብት አለው።',
          readMinutes: 4,
          isPublished: true,
          authorId: adminUser.id,
        },
        {
          slug: 'digital-safety-online-harassment',
          type: 'ARTICLE',
          category: 'DIGITAL_SAFETY',
          titleEn: 'Digital Safety & Preventing Online Harassment',
          titleAm: 'ዲጂታል ደህንነት እና የመስመር ላይ ትንኮሳን መከላከል',
          summaryEn:
            'Practical steps to protect social media accounts, recognize cyberstalking, and preserve evidence safely.',
          summaryAm: 'የማህበራዊ ሚዲያ አካውንቶችን ለመጠበቅ እና የመስመር ላይ ትንኮሳን ለመከላከል ተግባራዊ እርምጃዎች።',
          contentEn:
            '1. Enable two-factor authentication (2FA) using an authenticator app rather than SMS when possible.\n2. Review app permissions and location sharing on your phone.\n3. Use strong, unique passwords for email and messaging apps.\n4. If experiencing online harassment, document screenshots safely, block abusive accounts, and consult digital safety advocates.\n5. Remember: Quick Exit buttons leave the page quickly, but private browsing modes help minimize local device history.',
          contentAm:
            '1. ባለሁለት ደረጃ ማረጋገጫ (2FA) ይጠቀሙ።\n2. በስልክዎ ላይ የአካባቢ መጋራትን (Location Sharing) ይፈትሹ።\n3. ለኢሜይል እና መልእክት መተግበሪያዎች ጠንካራ የይለፍ ቃል ይጠቀሙ።\n4. የመስመር ላይ ትንኮሳ ካጋጠመዎት ማስረጃዎችን በጥንቃቄ ያስቀምጡ እና ድጋፍ ይጠይቁ።',
          readMinutes: 6,
          isPublished: true,
          authorId: adminUser.id,
        },
        {
          slug: 'personal-safety-planning-guide',
          type: 'VIDEO',
          category: 'PERSONAL_SAFETY',
          titleEn: 'Creating a Personal Safety Plan (Video Guide)',
          titleAm: 'የግል ደህንነት እቅድ ማዘጋጀት (የቪዲዮ መመሪያ)',
          summaryEn:
            'Step-by-step guidance on identifying safe places, trusted contacts, and emergency preparedness.',
          summaryAm: 'አስተማማኝ ቦታዎችን፣ የታመኑ ሰዎችን እና የአደጋ ጊዜ ዝግጅትን እንዴት ማቀድ እንደሚቻል መመሪያ።',
          contentEn:
            'A personal safety plan is a practical, personalized set of steps to help reduce risk during an unsafe situation. Key steps include identifying safe exits in your home, memorizing trusted phone numbers, keeping copies of essential documents in a secure place, and agreeing on a code word with a trusted friend or family member.',
          contentAm:
            'የግል ደህንነት እቅድ አስቸጋሪ ሁኔታ ሲፈጠር አደጋን ለመቀነስ የሚረዳ ተግባራዊ መመሪያ ነው። የታመኑ ስልክ ቁጥሮችን መያዝ፣ አስፈላጊ ሰነዶችን በደህና ቦታ ማስቀመጥ እና ከቅርብ ሰው ጋር የምስጢር ቃል መስማማትን ያካትታል።',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          readMinutes: 5,
          isPublished: true,
          authorId: adminUser.id,
        },
        {
          slug: 'gbv-prevention-community-awareness',
          type: 'ARTICLE',
          category: 'GBV_PREVENTION',
          titleEn: 'Recognizing Signs of Abuse and Supporting Survivors',
          titleAm: 'የጥቃት ምልክቶችን መለየት እና ተጎጂዎችን በክብር መደገፍ',
          summaryEn:
            'How friends, families, and communities can listen without judgment and connect survivors to verified care.',
          summaryAm: 'ቤተሰብ እና ማህበረሰብ ያለፍርድ እንዴት ማዳመጥ እና ወደ ተረጋገጠ ድጋፍ ማገናኘት እንደሚችሉ።',
          contentEn:
            'Abuse is not only physical—it can be emotional, financial, digital, or coercive. When someone confides in you, listen with empathy, believe them, never blame them, and respect their choices about when or whether to contact authorities or support organizations.',
          contentAm:
            'ጥቃት አካላዊ ብቻ አይደለም፤ ስነ-ልቦናዊ፣ ኢኮኖሚያዊ እና ዲጂታል ሊሆን ይችላል። አንድ ሰው ሲያማክርዎት በርህራሄ ያዳምጡ፣ አይውቀሱ እና ውሳኔያቸውን ያክብሩ።',
          readMinutes: 4,
          isPublished: true,
          authorId: adminUser.id,
        },
        {
          slug: 'hermap-privacy-faq',
          type: 'ARTICLE',
          category: 'FAQ',
          titleEn: 'FAQ: How የእሷMAP Protects Your Privacy',
          titleAm: 'ተደጋጋሚ ጥያቄዎች፡ የእሷMAP ግላዊነትዎን እንዴት ይጠብቃል?',
          summaryEn:
            'Answers about anonymous requests, data isolation, and what support organizations can and cannot see.',
          summaryAm: 'ስለ ስም-አልባ ጥያቄዎች፣ የመረጃ ጥበቃ እና ድርጅቶች ምን ማየት እንደሚችሉ የሚያብራሩ መልሶች።',
          contentEn:
            'When you submit an anonymous request on የእሷMAP, your name, email, and phone number are masked from support organizations. Only administrators or the explicitly assigned verified organization can view the request details needed to help you. Incident locations are never shown on any public map.',
          contentAm:
            'በየእሷMAP ስም-አልባ ጥያቄ ሲያቀርቡ ስምዎ፣ ኢሜይልዎ እና ስልክዎ ለድርጅቶች አይታይም። የተመደበው የተረጋገጠ ድርጅት ብቻ ድጋፍ ለመስጠት የሚያስፈልገውን መረጃ ያያል።',
          readMinutes: 3,
          isPublished: true,
          authorId: adminUser.id,
        },
      ],
    });
  }

  // 6. Synthetic Sample Support Requests (No real survivor data)
  if ((await prisma.supportRequest.count()) === 0 && primaryOrg && legalOrg) {
    const req1 = await prisma.supportRequest.create({
      data: {
        referenceNumber: 'HM-2026-100101',
        userId: generalUser.id,
        isAnonymous: false,
        category: 'EMOTIONAL_ABUSE',
        generalLocation: 'Addis Ababa - Arada (Sample)',
        description:
          '[Synthetic Demo Case] Requesting confidential psychological counseling and safety planning guidance regarding ongoing verbal intimidation.',
        assistanceTypes: JSON.stringify(['PSYCHOLOGICAL', 'SAFETY_PLANNING']),
        preferredContactMethod: 'IN_APP_ONLY',
        consentConfirmed: true,
        status: 'IN_PROGRESS',
        assignedOrgId: primaryOrg.id,
        assignedStaffId: staffUser.id,
        aiTopicTag: 'Psychological & Safety Planning',
      },
    });

    await prisma.supportMessage.createMany({
      data: [
        {
          requestId: req1.id,
          senderId: generalUser.id,
          senderRole: 'REQUESTER',
          body: 'Hello, I prefer communicating only inside this secure portal during daytime hours.',
        },
        {
          requestId: req1.id,
          senderId: staffUser.id,
          senderRole: 'ORG_STAFF',
          body: 'Thank you for reaching out. Your preference for daytime in-app messaging is noted. A counselor is available to discuss options whenever you feel ready.',
        },
      ],
    });

    await prisma.internalCaseNote.create({
      data: {
        requestId: req1.id,
        authorId: staffUser.id,
        note: '[Internal Staff Note - Demo] Initial intake reviewed; scheduled counselor availability window.',
      },
    });

    await prisma.supportRequest.create({
      data: {
        referenceNumber: 'HM-2026-100102',
        userId: generalUser.id,
        isAnonymous: true,
        category: 'ONLINE_HARASSMENT',
        generalLocation: 'Addis Ababa (Sample)',
        description:
          '[Synthetic Demo Case] Anonymous request for digital safety guidance and legal options regarding repeated online harassment.',
        assistanceTypes: JSON.stringify(['LEGAL', 'DIGITAL_SAFETY']),
        preferredContactMethod: 'IN_APP_ONLY',
        consentConfirmed: true,
        status: 'ASSIGNED',
        assignedOrgId: legalOrg.id,
        aiTopicTag: 'Digital Harassment & Legal Aid',
      },
    });

    await prisma.supportRequest.create({
      data: {
        referenceNumber: 'HM-2026-100103',
        userId: null,
        isAnonymous: true,
        category: 'ECONOMIC_ABUSE',
        generalLocation: 'Adama (Sample)',
        description:
          '[Synthetic Demo Case] Requesting information on economic support resources and legal rights regarding withheld household income.',
        assistanceTypes: JSON.stringify(['LEGAL', 'ECONOMIC_EMPOWERMENT']),
        preferredContactMethod: 'NO_CONTACT_ANONYMOUS',
        consentConfirmed: true,
        status: 'SUBMITTED',
        aiTopicTag: 'Economic Abuse & Legal Navigation',
      },
    });

    await prisma.supportRequest.create({
      data: {
        referenceNumber: 'HM-2026-100104',
        userId: null,
        isAnonymous: true,
        category: 'DOMESTIC_VIOLENCE',
        generalLocation: 'Bahir Dar (Sample)',
        description:
          '[Synthetic Demo Case] Seeking medical referral information and safe shelter contact options.',
        assistanceTypes: JSON.stringify(['MEDICAL', 'SHELTER']),
        preferredContactMethod: 'IN_APP_ONLY',
        consentConfirmed: true,
        status: 'RESOLVED',
        assignedOrgId: primaryOrg.id,
        aiTopicTag: 'Medical & Shelter Support',
      },
    });
  }

  // 7. Notifications, Audit Logs, Platform Config
  if ((await prisma.notification.count()) === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: generalUser.id,
          title: 'Support Request Assigned',
          message: 'Your request HM-2026-100101 is now In Progress with a verified care team.',
          type: 'STATUS',
          link: '/dashboard/requests',
        },
        {
          userId: adminUser.id,
          title: 'Pending Organization Review',
          message: '1 sample organization (Hawassa Safe Haven Network) is awaiting verification.',
          type: 'APPROVAL',
          link: '/admin/organizations',
        },
      ],
    });
  }

  if ((await prisma.auditLog.count()) === 0) {
    await prisma.auditLog.create({
      data: {
        actorId: adminUser.id,
        actorRole: 'ADMIN',
        action: 'SYSTEM_SEED_INITIALIZED',
        targetType: 'PLATFORM',
        metadataJson: JSON.stringify({ environment: 'demo', syntheticDataOnly: true }),
      },
    });
  }

  const defaultConfigs = [
    { key: 'DEMO_MODE', value: 'true' },
    { key: 'DATA_RETENTION_DAYS', value: '365' },
    { key: 'FAYDA_INTEGRATION_MODE', value: 'SIMULATED_DEMO' },
    { key: 'AI_ETHICS_HUMAN_REVIEW_REQUIRED', value: 'true' },
  ];

  for (const cfg of defaultConfigs) {
    await prisma.platformConfig.upsert({
      where: { key: cfg.key },
      update: {},
      create: cfg,
    });
  }

  console.log('[Seed] Completed successfully.');
}

main()
  .catch((err) => {
    console.error('[Seed] Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
