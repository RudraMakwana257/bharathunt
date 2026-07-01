#!/usr/bin/env node

/**
 * BharatHunt Seed Script
 * Creates sample users, products, and interactions for UI preview.
 *
 * Usage:
 *   node scripts/seed.mjs
 *
 * Requires .env.local with SUPABASE_SERVICE_ROLE_KEY set.
 * The service role key bypasses RLS — never expose it client-side.
 */

import { readFileSync } from 'fs';
import { createClient } from '@supabase/supabase-js';

// ── Parse .env.local ──────────────────────────────────────────────
function loadEnv() {
  const envFile = readFileSync('.env.local', 'utf-8');
  const env = {};
  for (const line of envFile.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Missing Supabase credentials in .env.local');
    process.exit(1);
  }
  return env;
}

const env = loadEnv();
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const NOW = new Date();

// ── Users ─────────────────────────────────────────────────────────
const USERS = [
  { email: 'rahul@example.com', username: 'rahulkumar', display_name: 'Rahul Kumar' },
  { email: 'priya@example.com', username: 'priyasharma', display_name: 'Priya Sharma' },
  { email: 'arjun@example.com', username: 'arjunpatel', display_name: 'Arjun Patel' },
  { email: 'ananya@example.com', username: 'ananyareddy', display_name: 'Ananya Reddy' },
  { email: 'vikram@example.com', username: 'vikramsingh', display_name: 'Vikram Singh' },
];

async function createUsers() {
  const userIds = {};
  for (const u of USERS) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: u.email,
      email_confirm: true,
      user_metadata: { display_name: u.display_name, username: u.username },
    });
    if (error) {
      // If user already exists, try to fetch them
      const { data: existing } = await supabase.auth.admin.listUsers();
      const found = existing?.users?.find((x) => x.email === u.email);
      if (found) {
        console.log(`  ${u.email} → already exists (${found.id})`);
        userIds[u.email] = found.id;
        continue;
      }
      console.error(`  Failed to create ${u.email}:`, error.message);
      continue;
    }
    userIds[u.email] = data.user.id;
    console.log(`  ${u.email} → created (${data.user.id})`);
  }
  return userIds;
}

// ── Products ──────────────────────────────────────────────────────
const PRODUCTS = [
  {
    slug: 'finsight',
    name: 'FinSight',
    tagline: 'AI-powered expense tracking for Indian freelancers and creators.',
    description:
      'FinSight connects to your UPI, bank accounts, and payment gateways to automatically categorise every transaction. Built for Indian freelancers who juggle multiple income streams.\n\nFeatures:\n- Auto-categorisation of UPI transactions\n- GST-ready invoice generation\n- Income tax estimation (New & Old regime)\n- Multi-platform: Web + Android + iOS',
    pricing_type: 'freemium',
    pricing_amount: 0,
    category: 'saas',
    tags: ['fintech', 'accounting', 'ai'],
    creator_email: 'rahul@example.com',
    trend_score: 92,
    days_ago: 14,
  },
  {
    slug: 'bhashini-translate',
    name: 'Bhashini Translate',
    tagline: 'Real-time Indian language translation API for your app or website.',
    description:
      'Bhashini Translate is a developer-first translation API supporting 22 Indian languages. Built on top of the government Bhashini project with additional optimisations for regional dialects.\n\nSupports:\n- 22 Indian languages including Maithili, Dogri, and Bodo\n- Real-time speech-to-text in 12 languages\n- OCR for Indian scripts\n- SDKs for JS, Python, Ruby, Go',
    pricing_type: 'paid',
    pricing_amount: 999,
    category: 'ai_tool',
    tags: ['nlp', 'api', 'languages'],
    creator_email: 'priya@example.com',
    trend_score: 88,
    days_ago: 10,
  },
  {
    slug: 'eve-ai-closet',
    name: 'Eve — AI Closet',
    tagline: 'Your personal AI stylist that curates outfits from your existing wardrobe.',
    description:
      'Eve learns your style preferences, scans your wardrobe photos, and suggests outfit combinations based on the weather, occasion, and your calendar.\n\nNo more spending 20 minutes deciding what to wear. Just open Eve, see what it recommends, and get dressed.\n\nIntegrates with Myntra, Ajio, and Tata Cliq for "complete the look" suggestions.',
    pricing_type: 'free',
    pricing_amount: null,
    category: 'mobile_app',
    tags: ['fashion', 'ai', 'lifestyle'],
    creator_email: 'arjun@example.com',
    trend_score: 75,
    days_ago: 7,
  },
  {
    slug: 'sabzi-se',
    name: 'Sabzi.se',
    tagline: 'Weekly vegetable subscription with hyperlocal delivery in 30 min.',
    description:
      'Sabzi.se connects you directly with local mandi vendors. No middlemen, no markup. Choose your weekly vegetable box and get it delivered within 30 minutes.\n\nAvailable in: Bengaluru, Hyderabad, Chennai, Pune, Delhi-NCR\n\nEach box is hand-picked and packed within 4 hours of harvest. We track freshness from farm to fridge.',
    pricing_type: 'paid',
    pricing_amount: 349,
    category: 'mobile_app',
    tags: ['groceries', 'delivery', 'local'],
    creator_email: 'ananya@example.com',
    trend_score: 70,
    days_ago: 5,
  },
  {
    slug: 'desi-devtools',
    name: 'Desi DevTools',
    tagline: 'VS Code extension pack for Indian developers — 12 essential tools.',
    description:
      'A curated collection of 12 VS Code extensions that every Indian developer needs:\n\n1. UPI Payment Snippet Generator\n2. Aadhaar Masking (for screenshots)\n3. Hindi/English Toggle Comments\n4. Rupee Symbol Formatter\n5. Indian Timezone Converter\n6. ISD Code Autocomplete\n7. PAN Number Validator\n8. GST Number Formatter\n9. IFSC Code Lookup\n10. Indian Address Formatter\n11. Railway PNR Checker (status bar)\n12. Chai Break Reminder ⏱️',
    pricing_type: 'free',
    pricing_amount: null,
    category: 'chrome_extension',
    tags: ['developer-tools', 'productivity', 'india'],
    creator_email: 'vikram@example.com',
    trend_score: 65,
    days_ago: 3,
  },
  {
    slug: 'medhak',
    name: 'Medhak AI',
    tagline: 'AI co-pilot for doctors — transcribes, summarises, and structures patient notes.',
    description:
      'Medhak listens to doctor-patient conversations and automatically generates structured clinical notes. Integrates with all major hospital management systems in India.\n\n- Supports English + Hindi code-switching\n- Ayurveda and Unani medicine modules\n- Prescription auto-generation with ICD-11 codes\n- Integration with Practo, 1mg, PharmEasy APIs',
    pricing_type: 'paid',
    pricing_amount: 2499,
    category: 'ai_tool',
    tags: ['healthcare', 'ai', 'productivity'],
    creator_email: 'rahul@example.com',
    trend_score: 60,
    days_ago: 2,
  },
  {
    slug: 'ragpickers-ui',
    name: 'Ragpickers UI',
    tagline: 'Open-source React component library inspired by Indian design aesthetics.',
    description:
      'Ragpickers UI is a React component library that brings Indian design sensibilities to the web. Vibrant colours, fluid typography (Devanagari + Latin), and patterns inspired by Indian textiles and architecture.\n\nIncludes:\n- 40+ components\n- Built with Radix + Tailwind\n- Accessible by default\n- Figma design kit included\n- Dual language support built-in',
    pricing_type: 'free',
    pricing_amount: null,
    category: 'ui_kit',
    tags: ['react', 'ui-library', 'open-source'],
    creator_email: 'arjun@example.com',
    trend_score: 55,
    days_ago: 1,
  },
  {
    slug: 'chai-backend',
    name: 'Chai 🫖 Backend',
    tagline: 'Node.js backend framework with zero-config Indian payment gateways.',
    description:
      'Chai Backend is a Node.js framework that comes with pre-configured integrations for Razorpay, Cashfree, PayU, and PhonePe — so you can start accepting payments in minutes instead of days.\n\nOther built-in features:\n- Aadhaar eSign integration\n- PAN and GST verification\n- Indian address autocomplete (Postal PIN db)\n- UPI Intent / Collect / QR generation\n- E-way bill generation for logistics',
    pricing_type: 'freemium',
    pricing_amount: 0,
    category: 'open_source',
    tags: ['nodejs', 'payments', 'framework'],
    creator_email: 'priya@example.com',
    trend_score: 50,
    days_ago: 0.5,
  },
];

function daysAgo(n) {
  const d = new Date(NOW);
  d.setDate(d.getDate() - n);
  return d;
}

async function seedProducts(userIds) {
  const productIds = {};

  for (const p of PRODUCTS) {
    const creatorId = userIds[p.creator_email];
    if (!creatorId) {
      console.warn(`  Skipping "${p.name}": creator ${p.creator_email} not found`);
      continue;
    }

    const publishedAt = daysAgo(p.days_ago);
    const payload = {
      creator_id: creatorId,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      pricing_type: p.pricing_type,
      pricing_amount: p.pricing_amount,
      category: p.category,
      tags: p.tags,
      status: 'published',
      trend_score: p.trend_score,
      popularity_score: Math.floor(Math.random() * 100),
      view_count: Math.floor(Math.random() * 1000 + 200),
      upvote_count: 0,
      comment_count: 0,
      feedback_count: 0,
      share_count: Math.floor(Math.random() * 60 + 5),
      bookmark_count: Math.floor(Math.random() * 40 + 3),
      avg_rating: 0,
      published_at: publishedAt.toISOString(),
      created_at: publishedAt.toISOString(),
      updated_at: publishedAt.toISOString(),
    };

    // Check if slug exists
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('slug', p.slug)
      .maybeSingle();

    if (existing) {
      console.log(`  ${p.slug} → already exists (${existing.id})`);
      productIds[p.slug] = existing.id;
      continue;
    }

    const { data, error } = await supabase.from('products').insert(payload).select('id').single();
    if (error) {
      console.error(`  Failed to create "${p.name}":`, error.message);
      continue;
    }
    productIds[p.slug] = data.id;
    console.log(`  ${p.slug} → created (${data.id})`);
  }

  return productIds;
}

// ── Upvotes ────────────────────────────────────────────────────────
const UPVOTE_PAIRS = [
  ['finsight', 'priya@example.com'],
  ['finsight', 'arjun@example.com'],
  ['finsight', 'ananya@example.com'],
  ['bhashini-translate', 'rahul@example.com'],
  ['bhashini-translate', 'ananya@example.com'],
  ['eve-ai-closet', 'rahul@example.com'],
  ['eve-ai-closet', 'priya@example.com'],
  ['eve-ai-closet', 'ananya@example.com'],
  ['eve-ai-closet', 'vikram@example.com'],
  ['sabzi-se', 'rahul@example.com'],
  ['sabzi-se', 'arjun@example.com'],
  ['desi-devtools', 'priya@example.com'],
  ['desi-devtools', 'ananya@example.com'],
  ['medhak', 'vikram@example.com'],
  ['ragpickers-ui', 'rahul@example.com'],
  ['ragpickers-ui', 'priya@example.com'],
  ['ragpickers-ui', 'ananya@example.com'],
  ['chai-backend', 'rahul@example.com'],
  ['chai-backend', 'vikram@example.com'],
];

async function seedUpvotes(productIds, userIds) {
  let count = 0;
  for (const [slug, email] of UPVOTE_PAIRS) {
    const pid = productIds[slug];
    const uid = userIds[email];
    if (!pid || !uid) continue;

    const { error } = await supabase.from('upvotes').upsert(
      { product_id: pid, user_id: uid },
      { onConflict: 'product_id,user_id', ignoreDuplicates: true },
    );
    if (error && error.code !== '23505') {
      console.warn(`  Upvote error (${slug} / ${email}):`, error.message);
    } else {
      count++;
    }
  }
  console.log(`  ${count} upvotes seeded`);
}

// ── Comments ──────────────────────────────────────────────────────
const COMMENTS = [
  { slug: 'finsight', email: 'priya@example.com', body: 'Been using this for a month. The auto-categorisation of UPI transactions is surprisingly accurate. Saved me hours at tax time.', days: 10 },
  { slug: 'finsight', email: 'arjun@example.com', body: 'Does it support GST filing directly or just invoice generation?', days: 9 },
  { slug: 'finsight', email: 'ananya@example.com', body: 'The UI is clean. One thing missing: split expense tracking for group projects.', days: 8 },
  { slug: 'bhashini-translate', email: 'vikram@example.com', body: 'Used this for a multilingual chatbot project. The Bodo and Maithili support is surprisingly good — better than Google Translate for those.', days: 7 },
  { slug: 'eve-ai-closet', email: 'rahul@example.com', body: 'My wife thought I hired a personal stylist. Great app!', days: 5 },
  { slug: 'eve-ai-closet', email: 'priya@example.com', body: "Would love to see a men's version specifically for Indian wedding season outfits.", days: 4 },
  { slug: 'desi-devtools', email: 'arjun@example.com', body: 'The Chai Break Reminder extension is absolutely essential. I have it set to 11 AM and 4 PM.', days: 2 },
  { slug: 'ragpickers-ui', email: 'vikram@example.com', body: "Finally! A component library that doesn't look like it was designed in California.", days: 1 },
];

async function seedComments(productIds, userIds) {
  for (const c of COMMENTS) {
    const pid = productIds[c.slug];
    const uid = userIds[c.email];
    if (!pid || !uid) continue;

    const { error } = await supabase.from('comments').insert({
      product_id: pid,
      user_id: uid,
      body: c.body,
      created_at: daysAgo(c.days).toISOString(),
    });
    if (error) console.warn(`  Comment error (${c.slug}):`, error.message);
  }
  console.log(`  ${COMMENTS.length} comments seeded`);
}

// ── Feedback ──────────────────────────────────────────────────────
const FEEDBACK = [
  {
    slug: 'finsight',
    email: 'vikram@example.com',
    loved: 'The auto-categorisation is magic. It correctly identified a payment to "Chai Sutta" as food and "UrbanClap" as services.',
    didnt_work: 'The mobile app crashes when I try to export PDF invoices for months with more than 50 transactions.',
    suggestion: 'Add a dark mode and the ability to split a single UPI transaction across multiple categories.',
    rating: 4,
    days: 6,
  },
  {
    slug: 'bhashini-translate',
    email: 'arjun@example.com',
    loved: 'Latency is impressive — under 200ms for Hindi-English translation. The SDK docs are well written.',
    didnt_work: 'The speech-to-text for Tamil is significantly worse than for Hindi. False positives on common words.',
    suggestion: 'Add a playground/console on the website so devs can test before signing up.',
    rating: 3,
    days: 5,
  },
  {
    slug: 'eve-ai-closet',
    email: 'vikram@example.com',
    loved: 'The weather-based outfit suggestions are surprisingly accurate. It knew it was raining in Bangalore before I did.',
    didnt_work: 'It sometimes suggests outfits that are in the laundry. Would be great to mark items as unavailable.',
    suggestion: 'Add a "packing list" feature for trips. I always forget something.',
    rating: 5,
    days: 3,
  },
];

async function seedFeedback(productIds, userIds) {
  for (const f of FEEDBACK) {
    const pid = productIds[f.slug];
    const uid = userIds[f.email];
    if (!pid || !uid) continue;

    const { error } = await supabase.from('feedback').upsert(
      {
        product_id: pid,
        user_id: uid,
        loved: f.loved,
        didnt_work: f.didnt_work,
        suggestion: f.suggestion,
        rating: f.rating,
        created_at: daysAgo(f.days).toISOString(),
      },
      { onConflict: 'product_id,user_id', ignoreDuplicates: true },
    );
    if (error) console.warn(`  Feedback error (${f.slug}):`, error.message);
  }
  console.log(`  ${FEEDBACK.length} feedback entries seeded`);
}

// ── Product Events (views) ────────────────────────────────────────
async function seedEvents(productIds) {
  const events = [];
  for (const slug of Object.keys(productIds)) {
    const pid = productIds[slug];
    const count = 40 + Math.floor(Math.random() * 80);
    for (let i = 0; i < count; i++) {
      const d = new Date(NOW);
      d.setDate(d.getDate() - Math.floor(Math.random() * 14));
      events.push({
        product_id: pid,
        event_type: 'view',
        ip_address: `203.0.113.${Math.floor(Math.random() * 254) + 1}`,
        created_at: d.toISOString(),
      });
    }
  }
  // Insert in batches
  for (let i = 0; i < events.length; i += 100) {
    const { error } = await supabase.from('product_events').insert(events.slice(i, i + 100));
    if (error) console.warn(`  Events batch error:`, error.message);
  }
  console.log(`  ${events.length} view events seeded`);
}

// ── Recalculate counts ────────────────────────────────────────────
async function recalculateCounts(productIds) {
  for (const [slug, pid] of Object.entries(productIds)) {
    const upvotes = await supabase.from('upvotes').select('*', { count: 'exact', head: true }).eq('product_id', pid);
    const comments = await supabase.from('comments').select('*', { count: 'exact', head: true }).eq('product_id', pid);
    const feedback = await supabase.from('feedback').select('*', { count: 'exact', head: true }).eq('product_id', pid);
    const views = await supabase.from('product_events').select('*', { count: 'exact', head: true }).eq('product_id', pid).eq('event_type', 'view');
    // Compute avg_rating directly from feedback table
    let avgRating = 0;
    const { data: feedbackRows } = await supabase
      .from('feedback')
      .select('rating')
      .eq('product_id', pid);
    if (feedbackRows && feedbackRows.length > 0) {
      avgRating = Math.round(
        feedbackRows.reduce((s, f) => s + f.rating, 0) / feedbackRows.length * 10
      ) / 10;
    }

    const { error } = await supabase
      .from('products')
      .update({
        upvote_count: upvotes.count ?? 0,
        comment_count: comments.count ?? 0,
        feedback_count: feedback.count ?? 0,
        view_count: views.count ?? 0,
        avg_rating: avgRating,
      })
      .eq('id', pid);

    if (error) console.warn(`  Count update error (${slug}):`, error.message);
  }
  console.log('  Counts recalculated');
}

// ── Main ──────────────────────────────────────────────────────────
async function main() {
  console.log('\n🔹 BharatHunt Seed Script\n');

  console.log('1. Creating users...');
  const userIds = await createUsers();
  if (Object.keys(userIds).length === 0) {
    console.error('No users created — cannot proceed');
    process.exit(1);
  }

  console.log('\n2. Creating products...');
  const productIds = await seedProducts(userIds);

  console.log('\n3. Seeding upvotes...');
  await seedUpvotes(productIds, userIds);

  console.log('\n4. Seeding comments...');
  await seedComments(productIds, userIds);

  console.log('\n5. Seeding feedback...');
  await seedFeedback(productIds, userIds);

  console.log('\n6. Seeding view events...');
  await seedEvents(productIds);

  console.log('\n7. Recalculating counts...');
  await recalculateCounts(productIds);

  console.log('\n✅ Seed complete!\n');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
